#!/usr/bin/env bash
set -euo pipefail
PACKAGE_DIR="$(cd -- "$(dirname -- "$0")/.." && pwd)"
RELEASE_ID="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["release"])' "$PACKAGE_DIR/build-manifest.json")"
WEB_BASE=/var/www/zhenzhu-web
EDGE_CONF=/etc/zhenzhu-relay/nginx.conf
BACKUP_DIR=/var/backups/zhenzhu-web
mkdir -p "$WEB_BASE/releases/$RELEASE_ID" "$BACKUP_DIR"
cp -a "$PACKAGE_DIR/dist/." "$WEB_BASE/releases/$RELEASE_ID/"
chmod -R a+rX "$WEB_BASE/releases/$RELEASE_ID"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
cp -a "$EDGE_CONF" "$BACKUP_DIR/nginx-$STAMP.conf"
readlink "$WEB_BASE/current" > "$BACKUP_DIR/previous-release-$STAMP.txt" || true
python3 - "$EDGE_CONF" "$WEB_BASE" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
if '# zhenzhu-web-start' not in s:
    needle='        location / {\n            proxy_pass http://127.0.0.1:18866;'
    assert s.count(needle)==1, 'Unexpected gateway config; no change made'
    block='''        # zhenzhu-web-start
        include /etc/nginx/mime.types;
        default_type application/octet-stream;
        root /var/www/zhenzhu-web/current;
        location = / { return 302 /app/; }
        location = /app { return 302 /app/; }
        location ~ ^/(app/|avatar\\.js$|motion\\.js$|ai-contract\\.js$|web-api\\.js$|web-adaptive\\.js$) {
            try_files $uri $uri/ =404;
            index index.html;
            add_header Cache-Control "no-cache";
            add_header X-Content-Type-Options nosniff always;
            add_header Referrer-Policy no-referrer always;
            add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self' https://ark.cn-beijing.volces.com; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'" always;
        }
        # zhenzhu-web-end
'''
    s=s.replace(needle,block+needle)
    # ACME validation remains reachable; ordinary HTTP links upgrade to HTTPS.
    s=s.replace('location / { return 404; }','location / { return 301 https://120.55.183.216$request_uri; }')
    p.write_text(s)
PY
if ! /usr/sbin/nginx -t -q -c "$EDGE_CONF"; then
  cp -a "$BACKUP_DIR/nginx-$STAMP.conf" "$EDGE_CONF"
  exit 1
fi
ln -sfn "$WEB_BASE/releases/$RELEASE_ID" "$WEB_BASE/current.next"
mv -Tf "$WEB_BASE/current.next" "$WEB_BASE/current"
systemctl reload zhenzhu-relay-edge
# Allow only this web app's origin; enrollment and pair credentials stay required.
cp -a /etc/zhenzhu-relay/relay.env "$BACKUP_DIR/relay-env-$STAMP"
chmod 600 "$BACKUP_DIR/relay-env-$STAMP"
python3 - <<'PY'
from pathlib import Path
p=Path('/etc/zhenzhu-relay/relay.env')
lines=p.read_text().splitlines()
for i,line in enumerate(lines):
    if line.startswith('RELAY_ORIGINS='):
        origins=list(filter(None,line.split('=',1)[1].split(',')))
        if 'https://120.55.183.216' not in origins:
            origins.append('https://120.55.183.216')
        lines[i]='RELAY_ORIGINS='+','.join(origins)
        break
else:
    lines.append('RELAY_ORIGINS=https://120.55.183.216')
p.write_text('\n'.join(lines)+'\n')
p.chmod(0o600)
PY
systemctl restart zhenzhu-relay
curl --retry 5 --retry-delay 1 --retry-all-errors --fail --silent --show-error https://120.55.183.216/health -H 'Origin: https://120.55.183.216'
curl --fail --silent --show-error -o /dev/null https://120.55.183.216/app/
printf '\nWeb release deployed: %s\n' "$RELEASE_ID"
