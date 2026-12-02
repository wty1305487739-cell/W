#!/usr/bin/env bash
# Run only on the selected Linux host after inspecting its existing services.
# Does not change cloud security groups, DNS, or register an ACME account.
set -euo pipefail
test "$(id -u)" = 0
test -f /opt/zhenzhu-relay/app.py
id zhenzhu-relay >/dev/null 2>&1 || useradd --system --home-dir /var/lib/zhenzhu-relay --shell /sbin/nologin zhenzhu-relay
install -d -m 700 -o zhenzhu-relay -g zhenzhu-relay /var/lib/zhenzhu-relay
install -d -m 700 /etc/zhenzhu-relay
install -d -m 755 /var/lib/zhenzhu-acme/.well-known/acme-challenge
install -d -m 755 /var/log/zhenzhu-relay
python3.11 -m venv /opt/zhenzhu-relay/venv
/opt/zhenzhu-relay/venv/bin/pip install --disable-pip-version-check -r /opt/zhenzhu-relay/requirements.txt
python3.11 -m venv /opt/zhenzhu-relay/certbot
/opt/zhenzhu-relay/certbot/bin/pip install --disable-pip-version-check 'certbot==5.10.0'
python3.11 - <<'PY'
from pathlib import Path
import secrets,os
p=Path('/etc/zhenzhu-relay/relay.env')
if not p.exists():
 fd=os.open(p,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
 with os.fdopen(fd,'w') as f:
  f.write('RELAY_DB=/var/lib/zhenzhu-relay/relay.sqlite3\nRELAY_HOSTS=120.55.183.216\nRELAY_PROXY_IPS=127.0.0.1,::1\nRELAY_ORIGINS=http://127.0.0.1:18765\nRELAY_ENROLLMENT_CODE='+secrets.token_urlsafe(32)+'\n')
PY
install -m 644 /opt/zhenzhu-relay/zhenzhu-relay.service /etc/systemd/system/zhenzhu-relay.service
install -m 644 /opt/zhenzhu-relay/zhenzhu-relay-edge.service /etc/systemd/system/zhenzhu-relay-edge.service
install -m 600 /opt/zhenzhu-relay/nginx-bootstrap.conf /etc/zhenzhu-relay/nginx.conf
systemctl daemon-reload
systemctl enable --now zhenzhu-relay.service
# Check the prepared proxy config without opening any new listening ports yet.
/usr/sbin/nginx -t -c /etc/zhenzhu-relay/nginx.conf
curl --fail --silent --show-error -H 'Host: 120.55.183.216' http://127.0.0.1:18866/health
printf '\nINTERNAL_RELAY_READY\n'
