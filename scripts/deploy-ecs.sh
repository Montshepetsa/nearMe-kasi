#!/usr/bin/env bash
# Run this script ON your Huawei Cloud ECS (after SSH) to deploy NearMe Kasi.
# Usage:
#   scp -r . user@<ECS-IP>:~/nearMe-kasi   # or git clone on the ECS
#   ssh user@<ECS-IP>
#   cd ~/nearMe-kasi && chmod +x scripts/deploy-ecs.sh && ./scripts/deploy-ecs.sh

set -e
cd "$(dirname "$0")/.."
PROJECT_ROOT="$(pwd)"

echo "=== NearMe Kasi ECS deploy ==="

# Install Docker if not present
if ! command -v docker &>/dev/null; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sh
  sudo usermod -aG docker "$USER" 2>/dev/null || true
  echo "Docker installed. If 'docker' is not found, run: newgrp docker"
  export DOCKER_CMD="sudo docker"
else
  DOCKER_CMD="docker"
fi

# Docker Compose v2
if $DOCKER_CMD compose version &>/dev/null; then
  COMPOSE="$DOCKER_CMD compose"
else
  COMPOSE="$DOCKER_CMD-compose"
fi

# .env: create from example if missing
if [ ! -f .env ]; then
  cp .env.example .env
  echo ""
  echo "Created .env from .env.example."
  echo "Edit .env and set:"
  echo "  NEXT_PUBLIC_API_BASE=http://<THIS-SERVER-PUBLIC-IP>:4000"
  echo "  NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ..."
  echo ""
  read -p "Press Enter after you've edited .env, or Ctrl+C to exit..."
fi

# Optional: set NEXT_PUBLIC_API_BASE to this machine's public IP if not set
if ! grep -q '^NEXT_PUBLIC_API_BASE=http' .env 2>/dev/null; then
  PUBLIC_IP=$(curl -s --max-time 3 https://ifconfig.me 2>/dev/null || true)
  if [ -n "$PUBLIC_IP" ]; then
    sed -i.bak "s|^NEXT_PUBLIC_API_BASE=.*|NEXT_PUBLIC_API_BASE=http://${PUBLIC_IP}:4000|" .env
    echo "Set NEXT_PUBLIC_API_BASE=http://${PUBLIC_IP}:4000 in .env"
  fi
fi

echo "Building and starting containers..."
$COMPOSE --env-file .env up --build -d

echo ""
echo "=== Deploy done ==="
echo "  App:  http://$(hostname -I 2>/dev/null | awk '{print $1}'):3000  (or use your ECS public IP:3000)"
echo "  API:  http://$(hostname -I 2>/dev/null | awk '{print $1}'):4000  (or use your ECS public IP:4000)"
echo "  Logs: $COMPOSE --env-file .env logs -f"
