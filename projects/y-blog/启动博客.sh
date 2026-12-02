#!/usr/bin/env bash
set -euo pipefail
project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd -- "$project_dir"
printf '%s\n' '博客首页：http://127.0.0.1:8788/#home' '登录页面：http://127.0.0.1:8788/login/' '博客管理：http://127.0.0.1:8788/admin/'
exec python3 blog_server.py --port 8788 --directory site
