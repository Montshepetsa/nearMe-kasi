#cloud-config
# NearMe Kasi: install Docker, clone repo, write .env, run docker compose (no manual steps)
package_update: true
package_upgrade: true

runcmd:
  - |
    set -e
    export DEBIAN_FRONTEND=noninteractive
    if ! command -v docker &>/dev/null; then
      curl -fsSL https://get.docker.com | sh
      usermod -aG docker ubuntu 2>/dev/null || true
    fi
    for i in 1 2 3 4 5 6 7 8 9 10; do
      docker info &>/dev/null && break
      sleep 3
    done
    APP_DIR=/home/ubuntu/nearMe-kasi
    sudo -u ubuntu git clone --depth 1 "__REPO_URL__" "$APP_DIR" || true
    if [ ! -f "$APP_DIR/docker-compose.yml" ]; then
      echo "Clone failed or repo empty; put app in $APP_DIR and run: docker compose --env-file .env up --build -d"
      exit 0
    fi
    cat > "$APP_DIR/.env" << 'ENVEOF'
NEXT_PUBLIC_API_BASE=__API_BASE__
NEXT_PUBLIC_MAPBOX_TOKEN=__MAPBOX_TOKEN__
ENVEOF
    chown ubuntu:ubuntu "$APP_DIR/.env"
    su - ubuntu -c "cd $APP_DIR && docker compose --env-file .env up --build -d"
    echo "NearMe Kasi deploy finished."
