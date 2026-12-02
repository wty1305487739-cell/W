#!/usr/bin/env bash
set -euo pipefail
curl --fail --silent --show-error --max-time 10 --resolve 120.55.183.216:443:127.0.0.1 https://120.55.183.216/health >/dev/null
openssl x509 -checkend 172800 -noout -in /etc/letsencrypt/live/120.55.183.216/fullchain.pem >/dev/null
python3.11 - <<'PY'
import shutil,sqlite3
p='/var/lib/zhenzhu-relay'
assert shutil.disk_usage(p).free > 1024**3, 'Relay disk space below 1 GiB'
with sqlite3.connect('file:'+p+'/relay.sqlite3?mode=ro',uri=True) as db:
 assert db.execute('PRAGMA quick_check').fetchone()[0]=='ok', 'Relay database health check failed'
PY
