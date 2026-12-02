#!/usr/bin/env bash
set -euo pipefail

task_example_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
task_project_root="$(cd -- "$task_example_dir/../.." && pwd)"

python3 - "$task_example_dir" "$task_project_root/preview_server.py" <<'PY'
from pathlib import Path
import os
import socket
import sys
import urllib.request

example_dir = Path(sys.argv[1])
server_script = Path(sys.argv[2])
preview_url = 'http://127.0.0.1:8795/'
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
try:
    with opener.open(preview_url, timeout=2) as response:
        page = response.read(65536).decode('utf-8', errors='replace')
    if '天南入境' in page and 'realm-hotspots' in page:
        print('新示例已经在运行，无需重复启动。')
        print('请直接打开：http://127.0.0.1:8795/#map')
        raise SystemExit(0)
except (OSError, ValueError):
    pass

with socket.socket() as probe:
    if probe.connect_ex(('127.0.0.1', 8795)) == 0:
        print('8795 端口正由其他服务使用，未结束或更改该服务。', file=sys.stderr)
        print('请释放此端口后再运行此脚本。', file=sys.stderr)
        raise SystemExit(1)

if not server_script.is_file():
    print(f'未找到现有预览脚本：{server_script}', file=sys.stderr)
    raise SystemExit(1)
print('正在启动独立新示例。保持终端窗口打开。', flush=True)
print('预览地址：http://127.0.0.1:8795/#map', flush=True)
os.execv(sys.executable, [sys.executable, str(server_script), '--port', '8795', '--directory', str(example_dir)])
PY
