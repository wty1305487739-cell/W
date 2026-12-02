#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -n "${NODE_BIN:-}" ]; then
  task_node="$NODE_BIN"
elif command -v node >/dev/null 2>&1; then
  task_node="$(command -v node)"
elif [ -x /home/tiange/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node ]; then
  task_node=/home/tiange/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node
else
  echo '需要 Node.js 24 或以上版本；也可用 NODE_BIN 指定运行文件。' >&2
  exit 1
fi
exec "$task_node" server/index.mjs
