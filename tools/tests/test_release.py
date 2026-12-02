import hashlib
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location("release", Path(__file__).resolve().parents[1] / "release.py")
release = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(release)


def notes():
    return {"based_on": "v1.0", "title": "新增搜索", "changes": {"新增": ["支持搜索项目内容"]},
            "checks": [], "known_issues": []}


class LocalRunner(release.Runner):
    def __init__(self, root):
        super().__init__(root)
        self.pushes = 0
        self.fail_push = False
        self.fail_check = False
        self.fail_commit = False

    def git_run(self, *args, network=False, check=True):
        if args[0] == "commit" and self.fail_commit:
            raise release.ReleaseError("simulated missing Git author")
        if network and args[0] == "fetch":
            return subprocess.CompletedProcess(args, 0, "", "")
        if network and args[0] == "push":
            self.pushes += 1
            if self.fail_push:
                raise release.ReleaseError("simulated interrupted upload")
            return subprocess.CompletedProcess(args, 0, "", "")
        return super().git_run(*args, check=check)

    def checks(self, _notes, _paths):
        if self.fail_check:
            raise release.ReleaseError("simulated failing test")
        return ["隔离测试"]


class LocalPublishingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        git = shutil.which("git")
        if not git:
            self.skipTest("Git is needed for the local repository tests")
        self.git = lambda *args: subprocess.check_output(
            [git, *args], cwd=self.root, text=True, encoding="utf-8", stderr=subprocess.STDOUT).strip()
        self.git("init", "--initial-branch=main")
        self.git("config", "user.name", "Release test")
        self.git("config", "user.email", "release-test@example.invalid")
        self.git("config", "core.autocrlf", "false")
        self.git("remote", "add", "origin", release.REMOTE)
        (self.root / "README.md").write_text("Initial\n", encoding="utf-8")
        (self.root / "CHANGELOG.md").write_text("# 更新记录\n\n## v1.0\n", encoding="utf-8")
        (self.root / ".gitignore").write_text(".release/next.json\n", encoding="utf-8")
        self.git("add", "--all")
        self.git("commit", "-m", "initial")
        self.initial = self.git("rev-parse", "HEAD")
        self.git("tag", "v1.0")
        self.git("update-ref", "refs/remotes/origin/main", self.initial)
        self.runner = LocalRunner(self.root)
        self.input = self.root / ".release/next.json"
        release.save_json(self.input, notes())

    def tearDown(self):
        self.temp.cleanup()

    def change(self):
        (self.root / "README.md").write_text("New complete version\n", encoding="utf-8")

    def test_dry_run_does_not_commit_or_create_version_files(self):
        self.change()
        result = release.finish(self.runner, self.input, dry_run=True)
        self.assertEqual(result["next"], "v1.1")
        self.assertEqual(self.git("rev-parse", "HEAD"), self.initial)
        self.assertFalse((self.root / "VERSION").exists())
        self.assertEqual(self.runner.pushes, 0)

    def test_failed_checks_prevent_commit_and_push(self):
        self.change()
        self.runner.fail_check = True
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        self.assertEqual(self.git("rev-parse", "HEAD"), self.initial)
        self.assertEqual(self.runner.pushes, 0)
        self.assertFalse((self.root / "VERSION").exists())

    def test_stale_notes_prevent_publishing(self):
        self.change()
        value = notes()
        value["based_on"] = "v0.9"
        release.save_json(self.input, value)
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        self.assertEqual(self.runner.pushes, 0)

    def test_empty_version_is_rejected(self):
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)

    def test_success_commits_notes_changelog_and_marker(self):
        self.change()
        with patch.object(release, "wait_for_release", return_value={"release_url": "https://example.invalid/v1.1"}):
            release.finish(self.runner, self.input)
        self.assertEqual((self.root / "VERSION").read_text().strip(), "v1.1")
        self.assertIn("支持搜索项目内容", (self.root / "docs/releases/v1.1.md").read_text(encoding="utf-8"))
        self.assertIn("## v1.0", (self.root / "CHANGELOG.md").read_text(encoding="utf-8"))
        self.assertEqual(self.git("status", "--porcelain"), "")
        self.assertFalse((self.root / ".git/release-pending.json").exists())

    def test_upload_failure_resumes_same_commit_without_new_version(self):
        self.change()
        self.runner.fail_push = True
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        first_commit = self.git("rev-parse", "HEAD")
        self.assertNotEqual(first_commit, self.initial)
        self.assertTrue((self.root / ".git/release-pending.json").exists())
        self.runner.fail_push = False
        with patch.object(release, "wait_for_release", return_value={"version": "v1.1"}):
            release.finish(self.runner, self.input)
        self.assertEqual(self.git("rev-parse", "HEAD"), first_commit)
        self.assertFalse((self.root / "docs/releases/v1.2.md").exists())
        self.assertEqual(self.runner.pushes, 2)

    def test_commit_failure_resumes_prepared_version(self):
        self.change()
        self.runner.fail_commit = True
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        self.assertEqual(self.git("rev-parse", "HEAD"), self.initial)
        self.assertEqual(release.read_json(self.root / ".git/release-pending.json")["phase"], "prepared")
        self.runner.fail_commit = False
        with patch.object(release, "wait_for_release", return_value={"version": "v1.1"}):
            release.finish(self.runner, self.input)
        self.assertTrue((self.root / "docs/releases/v1.1.md").exists())
        self.assertFalse((self.root / "docs/releases/v1.2.md").exists())

    def test_actions_failure_retains_pending_state(self):
        self.change()
        with patch.object(release, "wait_for_release", side_effect=release.ReleaseError("Actions failed")):
            with self.assertRaises(release.ReleaseError):
                release.finish(self.runner, self.input)
        self.assertTrue((self.root / ".git/release-pending.json").exists())

    def test_changed_files_cannot_be_mixed_into_pending_release(self):
        self.change()
        self.runner.fail_push = True
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        (self.root / "unrelated.txt").write_text("unfinished")
        self.runner.fail_push = False
        with self.assertRaises(release.ReleaseError):
            release.finish(self.runner, self.input)
        self.assertEqual(self.runner.pushes, 1)

    def test_wrong_remote_is_rejected(self):
        self.git("remote", "set-url", "origin", "https://github.com/example/wrong.git")
        with self.assertRaises(release.ReleaseError):
            self.runner.check_local()

    def test_lock_blocks_parallel_release_and_is_released(self):
        with release.release_lock(self.root):
            with self.assertRaises(release.ReleaseError):
                with release.release_lock(self.root):
                    self.fail("Second release lock unexpectedly acquired")
        self.assertFalse((self.root / ".git/release.lock").exists())


class FakeGitHub:
    def __init__(self, root):
        self.root = root
        self.env = {"GITHUB_REPOSITORY": release.REPOSITORY}
        self.commit = "b" * 40
        self.tags = {"v1.0": "a" * 40}
        self.releases = {}
        self.writes = []
        self.fail_release = False

    def git_run(self, *args, **_kwargs):
        return subprocess.CompletedProcess(args, 0, self.commit + "\n", "")

    def api(self, endpoint, *, body=None, missing_ok=False):
        if endpoint.startswith("git/ref/tags/"):
            sha = self.tags.get(endpoint.removeprefix("git/ref/tags/"))
            return {"object": {"type": "commit", "sha": sha}} if sha else None
        if endpoint == "git/matching-refs/tags/":
            return [{"ref": "refs/tags/" + v} for v in self.tags]
        if endpoint == "git/refs":
            self.tags[body["ref"].removeprefix("refs/tags/")] = body["sha"]
            self.writes.append("tag")
            return body
        if endpoint.startswith("releases/tags/"):
            return self.releases.get(endpoint.removeprefix("releases/tags/"))
        if endpoint == "releases":
            if self.fail_release:
                raise release.ReleaseError("simulated API outage after tag creation")
            value = {**body, "html_url": f"https://github.com/{release.REPOSITORY}/releases/tag/{body['tag_name']}"}
            self.releases[body["tag_name"]] = value
            self.writes.append("release")
            return value
        raise AssertionError(endpoint)


class GitHubPublishingTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.api = FakeGitHub(self.root)
        self.manifest("v1.1", "v1.0")

    def tearDown(self):
        self.temp.cleanup()

    def manifest(self, version, previous):
        body = release.render_notes(version, notes(), ["隔离测试"])
        path = self.root / f"docs/releases/{version}.md"
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body, encoding="utf-8")
        (self.root / "VERSION").write_text(version + "\n")
        release.save_json(self.root / ".release/current.json", {
            "version": version, "previous": previous, "title": "新增搜索",
            "notes": path.relative_to(self.root).as_posix(), "notes_sha256": hashlib.sha256(body.encode()).hexdigest()})

    def test_release_is_idempotent_and_points_to_exact_commit(self):
        release.publish_ci(self.api, self.api.commit)
        release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.tags["v1.1"], self.api.commit)
        self.assertEqual(self.api.writes, ["tag", "release"])

    def test_failed_release_can_resume_existing_tag(self):
        self.api.fail_release = True
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.api.fail_release = False
        release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, ["tag", "release"])

    def test_existing_tag_is_never_overwritten(self):
        self.api.tags["v1.1"] = "c" * 40
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, [])

    def test_notes_checksum_failure_prevents_any_remote_write(self):
        (self.root / "docs/releases/v1.1.md").write_text("changed")
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, [])

    def test_skipping_versions_is_rejected(self):
        self.manifest("v1.3", "v1.0")
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, [])

    def test_wrong_commit_and_repository_are_rejected(self):
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, "d" * 40)
        self.api.env["GITHUB_REPOSITORY"] = "someone/else"
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, [])

    def test_existing_release_is_not_silently_edited(self):
        release.publish_ci(self.api, self.api.commit)
        self.api.releases["v1.1"]["body"] = "manually modified"
        with self.assertRaises(release.ReleaseError):
            release.publish_ci(self.api, self.api.commit)
        self.assertEqual(self.api.writes, ["tag", "release"])


class GuardTests(unittest.TestCase):
    def test_numeric_versions_continue_after_nine(self):
        self.assertEqual(release.next_version("v1.9"), "v1.10")
        self.assertEqual(release.latest_version(["v1.9", "v1.10", "v1.2", "unrelated"]), "v1.10")

    def test_database_and_secrets_are_excluded_but_examples_allowed(self):
        for path in [".env", "src/.env.production", "data/app.sqlite-wal", "hosts.yml", "secret.pem"]:
            self.assertTrue(release.prohibited_path(path))
        self.assertFalse(release.prohibited_path(".env.example"))

    def test_secret_scan_reports_path_without_secret_value(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            secret = "ghp_" + "x" * 36
            (root / "config.txt").write_text(secret)
            with self.assertRaises(release.ReleaseError) as caught:
                release.scan_paths(root, ["config.txt"])
            self.assertNotIn(secret, str(caught.exception))

    def test_traversal_and_absolute_paths_are_rejected(self):
        for path in ["../outside", "/outside", "C:/outside", "..\\outside"]:
            with self.assertRaises(release.ReleaseError):
                release.within(Path.cwd(), path)

    def test_project_code_requires_project_checks(self):
        with tempfile.TemporaryDirectory() as temp:
            runner = release.Runner(temp)
            with self.assertRaises(release.ReleaseError):
                runner.checks(notes(), ["projects/y-blog/blog_service.py"])

    def test_missing_notes_and_shell_command_strings_are_rejected(self):
        value = notes()
        value["changes"] = {}
        with self.assertRaises(release.ReleaseError):
            release.validate_notes(value, "v1.0")
        value = notes()
        value["checks"] = [{"name": "bad", "command": "echo unsafe"}]
        with self.assertRaises(release.ReleaseError):
            release.validate_notes(value, "v1.0")


if __name__ == "__main__":
    unittest.main()
