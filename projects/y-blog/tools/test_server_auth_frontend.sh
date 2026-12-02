#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
# Actual backend generator feeds only an in-memory pipe, never chat output or files.
python3 -c 'import json;from auth_service import new_recovery;print(json.dumps([new_recovery()[1] for _ in range(32)]))' | /usr/lib/chatgpt/resources/cua_node/bin/node tools/test_server_auth_frontend.cjs
