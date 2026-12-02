#!/usr/bin/env bash
# Run only AFTER approval to open 80/443 and accept the CA subscriber agreement.
set -euo pipefail
test "$(id -u)" = 0
test -f /etc/zhenzhu-relay/relay.env
systemctl enable --now zhenzhu-relay-edge.service
/opt/zhenzhu-relay/certbot/bin/certbot certonly \
  --non-interactive --agree-tos --register-unsafely-without-email \
  --preferred-profile shortlived --webroot --webroot-path /var/lib/zhenzhu-acme \
  --ip-address 120.55.183.216 --cert-name 120.55.183.216 \
  --key-type ecdsa
install -m 600 /opt/zhenzhu-relay/nginx-ip-https.conf /etc/zhenzhu-relay/nginx.conf
/usr/sbin/nginx -t -c /etc/zhenzhu-relay/nginx.conf
systemctl reload zhenzhu-relay-edge.service
install -m 644 /opt/zhenzhu-relay/zhenzhu-cert-renew.service /etc/systemd/system/zhenzhu-cert-renew.service
install -m 644 /opt/zhenzhu-relay/zhenzhu-cert-renew.timer /etc/systemd/system/zhenzhu-cert-renew.timer
systemctl daemon-reload
systemctl enable --now zhenzhu-cert-renew.timer
# Verify trust and the IP SAN; do not disable TLS certificate checks.
curl --fail --silent --show-error --resolve 120.55.183.216:443:127.0.0.1 https://120.55.183.216/health
printf '\nHTTPS_READY\n'
openssl x509 -in /etc/letsencrypt/live/120.55.183.216/fullchain.pem -noout -issuer -dates -ext subjectAltName
systemctl list-timers zhenzhu-cert-renew.timer --no-pager
