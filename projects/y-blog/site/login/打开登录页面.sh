#!/usr/bin/env bash
set -euo pipefail
printf '%s\n' '登录入口：http://127.0.0.1:8788/login/' '若尚未运行博客，请先执行项目根目录的「启动博客.sh」。'
xdg-open 'http://127.0.0.1:8788/login/'
