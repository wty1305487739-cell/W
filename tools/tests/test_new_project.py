import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location("new_project", Path(__file__).resolve().parents[1] / "new_project.py")
projects = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(projects)


class ProjectClassificationTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.base = self.root / "projects"
        self.base.mkdir()
        projects.write_catalog(self.root, [])

    def snapshot(self):
        return {p.relative_to(self.root).as_posix(): p.read_bytes()
                for p in self.root.rglob("*") if p.is_file()}

    def test_multiple_projects_stay_separate_and_appear_in_index(self):
        first = projects.add_project(self.root, "blog", "博客", "文章和图片")
        (first / "app.txt").write_text("existing application", encoding="utf-8")
        second = projects.add_project(self.root, "inventory-tool", "库存管理", "库存和出入库记录")
        self.assertNotEqual(first, second)
        self.assertEqual((first / "app.txt").read_text(), "existing application")
        self.assertFalse((second / "app.txt").exists())
        self.assertEqual([p["id"] for p in projects.check_catalog(self.root)], ["blog", "inventory-tool"])
        index = (self.base / "README.md").read_text(encoding="utf-8")
        self.assertIn("库存管理", index)
        self.assertIn("[inventory-tool](inventory-tool/)", index)
        self.assertIn("尚未添加业务代码", (second / "README.md").read_text(encoding="utf-8"))

    def test_duplicate_project_never_overwrites_existing_files(self):
        first = projects.add_project(self.root, "blog", "博客", "现有项目")
        (first / "README.md").write_text("User documentation", encoding="utf-8")
        before = self.snapshot()
        with self.assertRaises(projects.ProjectError):
            projects.add_project(self.root, "blog", "新博客", "重复名称")
        self.assertEqual(self.snapshot(), before)

    def test_existing_directory_requires_explicit_registration(self):
        imported = self.base / "inventory"
        imported.mkdir()
        (imported / "README.md").write_text("Original docs", encoding="utf-8")
        (imported / "code.txt").write_bytes(b"original source")
        before = self.snapshot()
        with self.assertRaises(projects.ProjectError):
            projects.add_project(self.root, "inventory", "库存", "已导入的项目")
        self.assertEqual(self.snapshot(), before)
        projects.add_project(self.root, "inventory", "库存", "已导入的项目", existing=True)
        self.assertEqual((imported / "README.md").read_text(), "Original docs")
        self.assertEqual((imported / "code.txt").read_bytes(), b"original source")
        self.assertEqual(len(projects.check_catalog(self.root)), 1)

    def test_invalid_ids_cannot_escape_or_change_catalog(self):
        before = self.snapshot()
        for project_id in ["../outside", "..\\outside", "/absolute", "C:/outside", "Foo", "a--b", ".git", "con", "com1", "a" * 65]:
            with self.subTest(project_id=project_id), self.assertRaises(projects.ProjectError):
                projects.add_project(self.root, project_id, "新项目", "测试")
        self.assertEqual(self.snapshot(), before)
        self.assertFalse((self.root / "outside").exists())

    def test_empty_and_multiline_metadata_do_not_create_projects(self):
        before = self.snapshot()
        for name, description in [("", "用途"), ("名称\n注入", "用途"), ("名称", "用途\r另一行")]:
            with self.assertRaises(projects.ProjectError):
                projects.add_project(self.root, "new-project", name, description)
        self.assertEqual(self.snapshot(), before)

    def test_missing_and_unregistered_directories_block_checks(self):
        first = projects.add_project(self.root, "blog", "博客", "文章")
        first.rename(self.base / "renamed")
        with self.assertRaisesRegex(projects.ProjectError, "缺失"):
            projects.check_catalog(self.root)
        (self.base / "renamed").rename(first)
        (self.base / "unregistered").mkdir()
        with self.assertRaisesRegex(projects.ProjectError, "未登记"):
            projects.check_catalog(self.root)

    def test_stale_index_is_detected(self):
        projects.add_project(self.root, "blog", "博客", "文章")
        (self.base / "README.md").write_text("stale", encoding="utf-8")
        with self.assertRaisesRegex(projects.ProjectError, "索引"):
            projects.check_catalog(self.root)

    def test_duplicate_catalog_ids_are_rejected(self):
        projects.add_project(self.root, "blog", "博客", "文章")
        entry = projects.load_catalog(self.root)[0]
        (self.base / "catalog.json").write_text(json.dumps({"projects": [entry, entry]}), encoding="utf-8")
        with self.assertRaisesRegex(projects.ProjectError, "重复"):
            projects.check_catalog(self.root)

    def test_register_missing_directory_does_not_change_catalog(self):
        before = self.snapshot()
        with self.assertRaises(projects.ProjectError):
            projects.add_project(self.root, "missing", "尚未导入", "用途", existing=True)
        self.assertEqual(self.snapshot(), before)

    def test_names_cannot_break_markdown_table_or_inject_links(self):
        projects.add_project(self.root, "special", "名称|[链接](https://example.invalid)", "<b>用途</b>")
        index = (self.base / "README.md").read_text(encoding="utf-8")
        self.assertNotIn("[链接]", index)
        self.assertNotIn("<b>", index)
        row = next(line for line in index.splitlines() if "[special]" in line)
        self.assertEqual(row.count("|"), 4)
        projects.check_catalog(self.root)


if __name__ == "__main__":
    unittest.main()
