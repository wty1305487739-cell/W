#!/usr/bin/env python3
"""Finish a checked local version, then let GitHub Actions publish it."""
from __future__ import annotations

import argparse
import base64
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]
REPOSITORY = "wty1305487739-cell/W"
REMOTE = f"https://github.com/{REPOSITORY}.git"
VERSION_RE = re.compile(r"v(\d+)\.(\d+)")
SECRET_RE = re.compile(
    r"-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----|"
    r"(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|"
    r"sk-proj-[A-Za-z0-9_-]{30,}|AKIA[0-9A-Z]{16})"
)


class ReleaseError(RuntimeError):
    pass


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"))


def save_json(path, data):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix(path.suffix + ".tmp")
    temporary.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temporary.replace(path)


def version_key(version):
    match = VERSION_RE.fullmatch(version)
    if not match:
        raise ReleaseError(f"版本号格式必须是 v1.1、v1.2 等：{version}")
    return tuple(map(int, match.groups()))


def latest_version(tags):
    versions = [tag for tag in tags if VERSION_RE.fullmatch(tag)]
    return max(versions, key=version_key) if versions else "v1.0"


def next_version(previous):
    major, minor = version_key(previous)
    return f"v{major}.{minor + 1}"


def within(root, relative):
    path = PurePosixPath(relative)
    if path.is_absolute() or ".." in path.parts or "\\" in relative or ":" in relative:
        raise ReleaseError("路径必须位于项目目录内")
    result = (root / relative).resolve()
    if not result.is_relative_to(root.resolve()):
        raise ReleaseError("路径超出项目目录")
    return result


def validate_notes(notes, previous):
    if notes.get("based_on") != previous:
        raise ReleaseError(f"更新说明已过期：based_on 应为 {previous}，请填写本次实际改动")
    title = notes.get("title", "")
    if not isinstance(title, str) or not title.strip() or "\n" in title or len(title) > 100:
        raise ReleaseError("请填写一行、100 字以内的版本标题")
    groups = notes.get("changes", {})
    if not isinstance(groups, dict) or not groups or not any(groups.values()):
        raise ReleaseError("请填写至少一项实际更新内容")
    for group, items in groups.items():
        if group not in {"新增", "优化", "修复", "文档", "维护"}:
            raise ReleaseError(f"不支持的更新分类：{group}")
        if not isinstance(items, list) or any(not isinstance(x, str) or not x.strip() for x in items):
            raise ReleaseError("每个更新分类应包含文字列表")
    issues = notes.get("known_issues", [])
    if not isinstance(issues, list) or any(not isinstance(x, str) for x in issues):
        raise ReleaseError("known_issues 应为文字列表")
    checks = notes.get("checks", [])
    if not isinstance(checks, list):
        raise ReleaseError("checks 应为检查列表")
    for check in checks:
        command = check.get("command") if isinstance(check, dict) else None
        if not isinstance(command, list) or not command or any(not isinstance(x, str) for x in command):
            raise ReleaseError("检查命令必须是参数数组，不使用 shell 命令字符串")
        if not isinstance(check.get("name"), str) or not check["name"].strip():
            raise ReleaseError("每个检查需要名称")
    if SECRET_RE.search(json.dumps(notes, ensure_ascii=False)):
        raise ReleaseError("更新说明包含疑似密钥，不能公开发布")
    return notes


def prohibited_path(path):
    parts = PurePosixPath(path).parts
    name = parts[-1].lower()
    if any(part.lower() in {".ssh", ".aws", "node_modules", "__pycache__", ".venv"} for part in parts):
        return True
    if name in {".git-credentials", ".netrc", "hosts.yml", "recipient.key"}:
        return True
    if name.startswith(".env") and name not in {".env.example", ".env.sample", ".env.template"}:
        return True
    return bool(re.search(r"\.(?:key|pem|p12|pfx|log|sqlite\d*(?:-.*)?|db(?:-.*)?)$", name))


def scan_paths(root, paths):
    for relative in paths:
        path = within(root, relative)
        if prohibited_path(relative):
            raise ReleaseError(f"待发布文件包含本地数据或凭据文件：{relative}")
        if not path.exists():
            continue  # Deleting a tracked file is part of the submitted version.
        if not path.is_file() or path.is_symlink():
            raise ReleaseError(f"发布文件必须是普通文件：{relative}")
        if path.stat().st_size >= 100 * 1024 * 1024:
            raise ReleaseError(f"单个文件达到 GitHub 普通 Git 文件上限：{relative}")
        if path.stat().st_size <= 8 * 1024 * 1024:
            raw = path.read_bytes()
            if b"\0" not in raw[:8192] and SECRET_RE.search(raw.decode("utf-8", errors="replace")):
                raise ReleaseError(f"发现疑似密钥，已阻止发布：{relative}")


def render_notes(version, notes, checks):
    lines = [f"# {version} - {notes['title'].strip()}", ""]
    for group, items in notes["changes"].items():
        if items:
            lines.extend([f"## {group}", "", *[f"- {item}" for item in items], ""])
    lines.extend(["## 检查结果", "", *[f"- {name}：通过。" for name in checks], ""])
    if notes.get("known_issues"):
        lines.extend(["## 已知限制", "", *[f"- {item}" for item in notes["known_issues"]], ""])
    return "\n".join(lines)


class Runner:
    def __init__(self, root=ROOT):
        self.root = Path(root).resolve()
        local = self.root / ".git" / "release-local.json"
        self.local = read_json(local) if local.exists() else {}
        self.git = self.executable("git", "git")
        self.gh = self.executable("gh", "gh")
        self.env = os.environ.copy()
        if self.local.get("gh_config_dir"):
            self.env["GH_CONFIG_DIR"] = self.local["gh_config_dir"]
        self.env["GIT_TERMINAL_PROMPT"] = "0"
        self.env["GH_PROMPT_DISABLED"] = "1"
        self._network_env = None

    def executable(self, key, fallback):
        configured = self.local.get(key)
        if configured and Path(configured).is_file():
            return configured
        return shutil.which(fallback) or fallback

    def run(self, args, *, cwd=None, env=None, input=None, check=True):
        result = subprocess.run(args, cwd=cwd or self.root, env=env or self.env,
                                input=input, text=True, encoding="utf-8", errors="replace",
                                stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if check and result.returncode:
            # Credentials are only supplied through env, never arguments or printed stdout.
            raise ReleaseError(result.stderr.strip() or result.stdout.strip() or "命令执行失败")
        return result

    def git_run(self, *args, network=False, check=True):
        return self.run([self.git, *args], env=self.network_env() if network else self.env, check=check)

    def network_env(self):
        if self._network_env is None:
            token = self.env.get("GH_TOKEN") or self.env.get("GITHUB_TOKEN")
            if not token:
                result = self.run([self.gh, "auth", "token", "--hostname", "github.com"], check=False)
                if result.returncode:
                    raise ReleaseError("GitHub 授权不可用，请先登录 GitHub CLI")
                token = result.stdout.strip()
            if not token:
                raise ReleaseError("GitHub 授权不可用")
            env = self.env.copy()
            env["GIT_CONFIG_COUNT"] = "2"
            env["GIT_CONFIG_KEY_0"] = "credential.helper"
            env["GIT_CONFIG_VALUE_0"] = ""
            env["GIT_CONFIG_KEY_1"] = "http.https://github.com/.extraheader"
            encoded = base64.b64encode(("x-access-token:" + token).encode()).decode()
            env["GIT_CONFIG_VALUE_1"] = "AUTHORIZATION: basic " + encoded
            self._network_env = env
        return self._network_env

    def api(self, endpoint, *, body=None, missing_ok=False):
        args = [self.gh, "api", f"repos/{REPOSITORY}/{endpoint}"]
        if body is not None:
            args += ["--method", "POST", "--input", "-"]
        result = self.run(args, input=json.dumps(body) if body is not None else None, check=False)
        if result.returncode:
            if missing_ok and "HTTP 404" in result.stderr:
                return None
            raise ReleaseError(result.stderr.strip() or "GitHub API 请求失败")
        return json.loads(result.stdout)

    def changed_paths(self):
        changed = self.git_run("diff", "--name-only", "-z", "HEAD").stdout
        untracked = self.git_run("ls-files", "--others", "--exclude-standard", "-z").stdout
        return sorted(set((changed + untracked).strip("\0").split("\0")) - {""})

    def check_local(self):
        if self.git_run("rev-parse", "--show-toplevel").stdout.strip().replace("\\", "/") != self.root.as_posix():
            raise ReleaseError("请在 W 仓库内运行发布脚本")
        if self.git_run("remote", "get-url", "origin").stdout.strip().rstrip("/") != REMOTE:
            raise ReleaseError("origin 与指定的 W 仓库不一致，已停止发布")
        if self.git_run("branch", "--show-current").stdout.strip() != "main":
            raise ReleaseError("请先将完整版本合并到 main 分支")
        if self.git_run("ls-files", "-u").stdout.strip():
            raise ReleaseError("存在未解决的合并冲突")

    def checks(self, notes, paths):
        project_code = any(p.startswith("projects/") and Path(p).suffix.lower() in
                           {".py", ".js", ".mjs", ".cjs", ".vue", ".html", ".css", ".sql"} for p in paths)
        if project_code and not notes.get("checks"):
            raise ReleaseError("本次修改了应用代码，请在 next.json 中填写相关测试或构建检查")
        checks = [
            {"name": "发布流程回归测试", "command": ["{python}", "-m", "unittest", "discover", "-s", "tools/tests", "-v"]},
            {"name": "项目分类与索引检查", "command": ["{python}", "tools/new_project.py", "check"]},
        ]
        checks += notes.get("checks", [])
        passed = []
        for check in checks:
            cwd = within(self.root, check.get("cwd", "."))
            command = [sys.executable if x == "{python}" else x for x in check["command"]]
            print(f"检查：{check['name']}", flush=True)
            result = self.run(command, cwd=cwd, check=False)
            if result.returncode:
                raise ReleaseError(f"{check['name']} 未通过\n{result.stderr}\n{result.stdout}")
            passed.append(check["name"])
        return passed


@contextmanager
def release_lock(root):
    path = root / ".git" / "release.lock"
    try:
        fd = os.open(path, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
    except FileExistsError as exc:
        raise ReleaseError("已有发布任务正在运行；若进程已退出，确认后删除 .git/release.lock 再继续") from exc
    try:
        os.write(fd, str(os.getpid()).encode())
        os.close(fd)
        yield
    finally:
        path.unlink(missing_ok=True)


def complete_local_commit(runner, pending, pending_path):
    """Recover even if Git commit failed, or the process exited just after it."""
    head = runner.git_run("rev-parse", "HEAD").stdout.strip()
    if runner.git_run("diff", "--quiet", check=False).returncode or runner.git_run(
            "ls-files", "--others", "--exclude-standard").stdout.strip():
        raise ReleaseError("已准备的版本出现额外改动，请先核对工作区")
    if runner.git_run("write-tree").stdout.strip() != pending["tree"]:
        raise ReleaseError("暂存区与已检查的版本不一致")
    if head == pending["base_commit"]:
        runner.git_run("commit", "-m", pending["message"])
        head = runner.git_run("rev-parse", "HEAD").stdout.strip()
    else:
        parent = runner.git_run("rev-parse", "HEAD^").stdout.strip()
        tree = runner.git_run("rev-parse", "HEAD^{tree}").stdout.strip()
        message = runner.git_run("log", "-1", "--format=%s").stdout.strip()
        if (parent, tree, message) != (pending["base_commit"], pending["tree"], pending["message"]):
            raise ReleaseError("本地提交与准备中的版本不一致")
    committed = {"version": pending["version"], "commit": head, "phase": "committed"}
    save_json(pending_path, committed)
    return committed


def finish(runner, notes_path, *, dry_run=False, timeout=1200):
    runner.check_local()
    pending_path = runner.root / ".git" / "release-pending.json"
    if pending_path.exists():
        pending = read_json(pending_path)
        if dry_run:
            print(json.dumps({"pending": pending}, ensure_ascii=False))
            return pending
        if pending.get("phase") == "prepared":
            pending = complete_local_commit(runner, pending, pending_path)
        if runner.changed_paths() or runner.git_run("rev-parse", "HEAD").stdout.strip() != pending["commit"]:
            raise ReleaseError("上次发布尚未完成；请先完成该提交的发布，不要覆盖历史版本")
    else:
        runner.git_run("fetch", "--tags", "origin", network=True)
        if runner.git_run("merge-base", "--is-ancestor", "origin/main", "HEAD", check=False).returncode:
            raise ReleaseError("远端 main 有本地未合并的更新，请先同步并处理冲突")
        tags = runner.git_run("tag", "--list").stdout.splitlines()
        previous = latest_version(tags)
        version = next_version(previous)
        notes = validate_notes(read_json(notes_path), previous)
        paths = runner.changed_paths()
        head = runner.git_run("rev-parse", "HEAD").stdout.strip()
        previous_commit = runner.git_run("rev-parse", previous + "^{commit}").stdout.strip()
        if not paths and head == previous_commit:
            raise ReleaseError("没有新的代码或文档改动，不创建空版本")
        # Include already committed changes since the previous published version in checks.
        committed_paths = runner.git_run("diff", "--name-only", previous, "HEAD").stdout.splitlines()
        paths = sorted(set(paths + committed_paths))
        scan_paths(runner.root, paths)
        checks = runner.checks(notes, paths)
        if dry_run:
            preview = {"previous": previous, "next": version, "changed_files": len(paths), "checks": checks}
            print(json.dumps(preview, ensure_ascii=False))
            return preview
        body = render_notes(version, notes, checks)
        notes_relative = f"docs/releases/{version}.md"
        notes_file = runner.root / notes_relative
        if notes_file.exists():
            raise ReleaseError(f"版本说明已存在：{notes_relative}，不会覆盖")
        notes_file.parent.mkdir(parents=True, exist_ok=True)
        notes_file.write_text(body, encoding="utf-8")
        (runner.root / "VERSION").write_text(version + "\n", encoding="utf-8")
        manifest = {"version": version, "previous": previous, "title": notes["title"],
                    "notes": notes_relative, "notes_sha256": hashlib.sha256(body.encode()).hexdigest(),
                    "checks_passed": checks}
        save_json(runner.root / ".release/current.json", manifest)
        changelog = runner.root / "CHANGELOG.md"
        old = changelog.read_text(encoding="utf-8")
        if old.startswith("# 更新记录\n"):
            old = old[len("# 更新记录\n"):].lstrip()
        date = datetime.now(timezone(timedelta(hours=8))).date().isoformat()
        entry = body.replace(f"# {version} - ", f"## {version} - {date} - ", 1)
        entry = re.sub(r"^## (新增|优化|修复|文档|维护|检查结果|已知限制)$", r"### \1", entry, flags=re.M)
        changelog.write_text("# 更新记录\n\n" + entry + "\n" + old, encoding="utf-8")
        scan_paths(runner.root, runner.changed_paths())
        runner.git_run("add", "--all")
        pending = {"version": version, "phase": "prepared", "base_commit": head,
                   "tree": runner.git_run("write-tree").stdout.strip(),
                   "message": f"release: {version} - {notes['title']}"}
        save_json(pending_path, pending)
        pending = complete_local_commit(runner, pending, pending_path)
    print(f"上传 {pending['version']}：{pending['commit'][:8]}", flush=True)
    runner.git_run("push", "origin", "HEAD:refs/heads/main", network=True)
    print("代码已上传，等待 GitHub Actions 发布版本……", flush=True)
    result = wait_for_release(runner, pending, timeout)
    pending_path.unlink()
    print(json.dumps(result, ensure_ascii=False), flush=True)
    return result


def tag_commit(runner, version):
    ref = runner.api(f"git/ref/tags/{version}", missing_ok=True)
    if ref is None:
        return None
    obj = ref["object"]
    return runner.api("git/tags/" + obj["sha"])["object"]["sha"] if obj["type"] == "tag" else obj["sha"]


def wait_for_release(runner, pending, timeout):
    deadline = time.monotonic() + timeout
    last_status = None
    while time.monotonic() < deadline:
        runs = runner.api(f"actions/runs?head_sha={pending['commit']}&per_page=30")["workflow_runs"]
        matching = [r for r in runs if r.get("path", "").split("@")[0] == ".github/workflows/release.yml"]
        if matching:
            run = max(matching, key=lambda r: (r.get("run_attempt", 1), r["id"]))
            status = run["status"] + ":" + str(run.get("conclusion"))
            if status != last_status:
                print(f"GitHub Actions：{status} {run['html_url']}", flush=True)
                last_status = status
            if run["status"] == "completed":
                if run["conclusion"] != "success":
                    raise ReleaseError("GitHub Actions 未成功，保留待发布状态。详情：" + run["html_url"])
                release = runner.api(f"releases/tags/{pending['version']}")
                if release["draft"] or tag_commit(runner, pending["version"]) != pending["commit"]:
                    raise ReleaseError("发布结果与本地提交不一致")
                runner.git_run("fetch", "--tags", "origin", network=True)
                return {**pending, "release_url": release["html_url"], "actions_url": run["html_url"]}
        time.sleep(5)
    raise ReleaseError("等待发布超时，提交已保留；重新执行相同命令会继续核对，不会另建版本")


def publish_ci(runner, commit):
    if runner.env.get("GITHUB_REPOSITORY", REPOSITORY) != REPOSITORY:
        raise ReleaseError("此发布流程只允许在指定仓库运行")
    if runner.git_run("rev-parse", "HEAD").stdout.strip() != commit:
        raise ReleaseError("检出的代码与工作流提交不一致")
    manifest = read_json(runner.root / ".release/current.json")
    version = manifest["version"]
    if (runner.root / "VERSION").read_text().strip() != version:
        raise ReleaseError("VERSION 与发布清单不一致")
    if manifest["notes"] != f"docs/releases/{version}.md":
        raise ReleaseError("版本说明路径不正确")
    body = within(runner.root, manifest["notes"]).read_text(encoding="utf-8")
    if hashlib.sha256(body.encode()).hexdigest() != manifest["notes_sha256"]:
        raise ReleaseError("版本说明校验失败")
    existing_commit = tag_commit(runner, version)
    if existing_commit and existing_commit != commit:
        raise ReleaseError("同名版本指向另一提交，不允许覆盖")
    if not existing_commit:
        refs = runner.api("git/matching-refs/tags/")
        previous = latest_version([r["ref"].removeprefix("refs/tags/") for r in refs])
        if manifest["previous"] != previous or version != next_version(previous):
            raise ReleaseError("版本号不连续或另一个版本已抢先发布，请同步后重试")
        runner.api("git/refs", body={"ref": "refs/tags/" + version, "sha": commit})
    release = runner.api("releases/tags/" + version, missing_ok=True)
    title = f"{version} - {manifest['title']}"
    if release is None:
        release = runner.api("releases", body={"tag_name": version, "target_commitish": commit,
                                             "name": title, "body": body, "draft": False,
                                             "prerelease": False, "make_latest": "true"})
    if release["draft"] or release["body"] != body or release["name"] != title:
        raise ReleaseError("已有发布内容与本次版本不一致，不会覆盖")
    if tag_commit(runner, version) != commit:
        raise ReleaseError("远端标签核对失败")
    print(release["html_url"], flush=True)
    return release


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="mode", required=True)
    local = sub.add_parser("finish")
    local.add_argument("--notes", default=".release/next.json")
    local.add_argument("--dry-run", action="store_true")
    local.add_argument("--timeout", type=int, default=1200)
    ci = sub.add_parser("publish-ci")
    ci.add_argument("--commit", required=True)
    args = parser.parse_args()
    try:
        runner = Runner()
        if args.mode == "finish":
            with release_lock(ROOT):
                finish(runner, within(ROOT, args.notes), dry_run=args.dry_run, timeout=args.timeout)
        else:
            publish_ci(runner, args.commit)
    except (ReleaseError, OSError, ValueError, KeyError) as exc:
        print(f"发布未完成：{exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
