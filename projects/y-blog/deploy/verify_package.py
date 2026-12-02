#!/usr/bin/env python3
"""Check the exact release files before first run; never writes application data."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'release-manifest.json').read_text(encoding='utf-8'))
failures = []
for name, expected in manifest['files'].items():
    path = root / name
    if path.is_symlink() or not path.is_file():
        failures.append(name + ': 文件缺失或为软链接')
        continue
    checksum = hashlib.sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            checksum.update(block)
    digest = checksum.hexdigest()
    if path.stat().st_size != expected['bytes'] or digest != expected['sha256']:
        failures.append(name + ': 内容已改变')
if failures:
    print('\n'.join(failures))
    raise SystemExit(1)
print(f"校验通过：{len(manifest['files'])} 个文件。数据文件启动后会正常变化，本校验用于首次解压。")
