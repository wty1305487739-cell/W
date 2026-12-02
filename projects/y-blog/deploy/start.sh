#!/usr/bin/env bash
set -euo pipefail
project_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$project_dir"
: "${BLOG_PUBLIC_ORIGIN:?请在 /etc/y-blog.env 中配置 BLOG_PUBLIC_ORIGIN=https://你的域名}"
exec "${BLOG_PYTHON:-python3}" -u blog_server.py --port "${BLOG_PORT:-8788}" \
  --directory "$project_dir/site" --data-directory "$project_dir/data/blog" \
  --public-origin "$BLOG_PUBLIC_ORIGIN"
