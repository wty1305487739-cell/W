#!/usr/bin/env python3
"""Create or register a separately classified project in W."""
from __future__ import annotations

import argparse
import html
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
ID_RE = re.compile(r"[a-z][a-z0-9]*(?:-[a-z0-9]+)*")
RESERVED_RE = re.compile(r"(?:con|prn|aux|nul|com[1-9]|lpt[1-9])")


class ProjectError(ValueError):
    pass


def metadata(project_id, name, description):
    if (not isinstance(project_id, str) or len(project_id) > 64
            or not ID_RE.fullmatch(project_id) or RESERVED_RE.fullmatch(project_id)):
        raise ProjectError("项目标识须为小写英文字母开头的字母、数字和连字符，例如 inventory-tool")
    for label, value, limit in [("名称", name, 100), ("说明", description, 500)]:
        if (not isinstance(value, str) or not value.strip() or len(value) > limit
                or any(ord(char) < 32 or ord(char) == 127 for char in value)):
            raise ProjectError(f"项目{label}须为非空单行文字，最多 {limit} 字")
    return {"id": project_id, "name": name.strip(), "description": description.strip()}


def project_base(root):
    base = Path(root).resolve() / "projects"
    if not base.is_dir() or base.is_symlink() or base.resolve() != base:
        raise ProjectError("projects 必须是仓库内的普通目录")
    return base


def plain_file(path):
    if path.is_symlink() or path.resolve() != path or (path.exists() and not path.is_file()):
        raise ProjectError(f"索引文件必须是仓库内的普通文件：{path.name}")


def load_catalog(root):
    path = project_base(root) / "catalog.json"
    plain_file(path)
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(data, dict) or not isinstance(data.get("projects"), list):
        raise ProjectError("catalog.json 必须包含 projects 列表")
    entries, seen = [], set()
    for item in data["projects"]:
        if not isinstance(item, dict):
            raise ProjectError("项目登记项格式错误")
        entry = metadata(item.get("id"), item.get("name"), item.get("description"))
        if entry["id"] in seen:
            raise ProjectError(f"项目标识重复：{entry['id']}")
        seen.add(entry["id"])
        entries.append(entry)
    return entries


def markdown(value):
    value = html.escape(value, quote=False)
    # Keep user-provided names/descriptions as text, including in table cells.
    for char in "\\`*_{}[]()#+-.!|":
        value = value.replace(char, f"&#{ord(char)};")
    return value


def render_index(entries):
    lines = ["# 项目目录", "", "<!-- 由 tools/new_project.py 根据 catalog.json 生成。 -->", "",
             "每个项目使用独立文件夹。新建或导入项目的方法见[新项目说明](../docs/新项目说明.md)。", "",
             "| 项目 | 独立目录 | 内容 |", "| --- | --- | --- |"]
    for item in sorted(entries, key=lambda item: item["id"]):
        lines.append(f"| {markdown(item['name'])} | [{item['id']}]({item['id']}/) | {markdown(item['description'])} |")
    return "\n".join(lines) + "\n"


def validate_layout(root, entries):
    base = project_base(root)
    expected = {item["id"] for item in entries}
    for project_id in sorted(expected):
        path = base / project_id
        if not path.is_dir() or path.is_symlink() or path.resolve() != path:
            raise ProjectError(f"项目目录缺失或不是普通目录：projects/{project_id}")
    actual = {path.name for path in base.iterdir() if path.is_dir() or path.is_symlink()}
    if actual - expected:
        raise ProjectError("存在未登记的项目目录：" + "、".join(sorted(actual - expected)))


def check_catalog(root=ROOT):
    entries = load_catalog(root)
    validate_layout(root, entries)
    path = project_base(root) / "README.md"
    plain_file(path)
    if not path.exists() or path.read_text(encoding="utf-8") != render_index(entries):
        raise ProjectError("项目索引与登记表不一致，请运行 python tools/new_project.py index")
    return entries


def write_catalog(root, entries):
    base = project_base(root)
    for name in ("catalog.json", "README.md"):
        plain_file(base / name)
    (base / "catalog.json").write_text(
        json.dumps({"projects": entries}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (base / "README.md").write_text(render_index(entries), encoding="utf-8")


def add_project(root, project_id, name, description, *, existing=False):
    entry = metadata(project_id, name, description)
    entries = load_catalog(root)
    if any(item["id"] == project_id for item in entries):
        raise ProjectError(f"项目已登记，不会重复创建：{project_id}")
    path = project_base(root) / project_id
    plain_file(project_base(root) / "README.md")
    if existing:
        # Validate the imported directory; never modify its existing files.
        validate_layout(root, entries + [entry])
    else:
        if path.exists() or path.is_symlink():
            raise ProjectError(f"目录已存在，不会覆盖；如需登记请使用 register：projects/{project_id}")
        check_catalog(root)
        path.mkdir()
        (path / "README.md").write_text(
            f"# {markdown(entry['name'])}\n\n{markdown(entry['description'])}\n\n"
            f"项目标识：`{project_id}`。本项目的代码、资源、测试和文档均保存在本目录内。\n\n"
            "开发与发布遵循仓库根目录的 [AGENTS.md](../../AGENTS.md)。"
            "完成实际功能和必要检查后，统一发布到 W 仓库，并在更新说明中注明本项目。\n\n"
            "## 开发说明\n\n此目录刚创建，尚未添加业务代码。开发时补充依赖、启动方式和测试命令。\n",
            encoding="utf-8")
    write_catalog(root, entries + [entry])
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="mode", required=True)
    for mode, help_text in [("create", "新建独立项目目录并登记"), ("register", "登记已导入的独立项目目录")]:
        command = sub.add_parser(mode, help=help_text)
        command.add_argument("id", help="项目英文标识，例如 inventory-tool")
        command.add_argument("--name", required=True, help="项目显示名称，可以使用中文")
        command.add_argument("--description", required=True, help="项目用途的简短说明")
    sub.add_parser("check", help="检查目录、登记表和项目索引是否一致")
    sub.add_parser("index", help="根据登记表重新生成项目索引")
    args = parser.parse_args()
    try:
        if args.mode == "check":
            print(f"项目分类检查通过：{len(check_catalog())} 个独立项目")
        elif args.mode == "index":
            entries = load_catalog(ROOT)
            validate_layout(ROOT, entries)
            path = project_base(ROOT) / "README.md"
            plain_file(path)
            path.write_text(render_index(entries), encoding="utf-8")
            print("已更新 projects/README.md")
        else:
            path = add_project(ROOT, args.id, args.name, args.description, existing=args.mode == "register")
            print(f"已{'登记' if args.mode == 'register' else '创建并登记'}：projects/{path.name}")
    except (ProjectError, OSError, ValueError) as exc:
        print(f"项目分类未完成：{exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
