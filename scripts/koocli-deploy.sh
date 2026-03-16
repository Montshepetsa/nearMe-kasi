#!/usr/bin/env bash
# Deploy NearMe Kasi to Huawei Cloud using KooCLI (hcloud). No Terraform, no console clicks.
#
# Prereqs:
#   - Install KooCLI: https://support.huaweicloud.com/intl/en-us/usermanual-hcli/hcli_01_001.html
#   - Configure: hcloud configure init  (or set HUAWEICLOUD_ACCESS_KEY / HUAWEICLOUD_SECRET_KEY)
#   - Set below env vars (or pass as arguments): REPO_URL, MAPBOX_TOKEN, SSH_PUBLIC_KEY or SSH_PUBLIC_KEY_FILE
#
# Usage:
#   export REPO_URL="https://github.com/youruser/nearMe-kasi.git"
#   export MAPBOX_TOKEN="pk.eyJ..."
#   export SSH_PUBLIC_KEY_FILE=~/.ssh/id_rsa.pub
#   ./scripts/koocli-deploy.sh
#
# Or with region:
#   REGION=af-south-1 ./scripts/koocli-deploy.sh

set -e
REGION="${REGION:-af-south-1}"
NAME="${NAME:-nearme-kasi}"

if [ -z "$REPO_URL" ] || [ -z "$MAPBOX_TOKEN" ]; then
  echo "Set REPO_URL and MAPBOX_TOKEN (and optionally SSH_PUBLIC_KEY or SSH_PUBLIC_KEY_FILE)."
  exit 1
fi

if [ -n "$SSH_PUBLIC_KEY_FILE" ]; then
  SSH_PUBLIC_KEY="$(cat "$SSH_PUBLIC_KEY_FILE")"
fi
if [ -z "$SSH_PUBLIC_KEY" ]; then
  echo "Set SSH_PUBLIC_KEY or SSH_PUBLIC_KEY_FILE (e.g. contents of id_rsa.pub)."
  exit 1
fi

if ! command -v hcloud &>/dev/null; then
  echo "KooCLI (hcloud) not found. Install from: https://support.huaweicloud.com/intl/en-us/usermanual-hcli/hcli_01_001.html"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
USER_DATA_TPL="$SCRIPT_DIR/koocli-user_data.yaml.tpl"

echo "=== NearMe Kasi deploy via KooCLI (region=$REGION) ==="

# 1) VPC
echo "Creating VPC..."
VPC_JSON=$(hcloud VPC CreateVpc --cli-region="$REGION" --vpc.name="${NAME}-vpc" --vpc.cidr="192.168.0.0/16" -o json 2>/dev/null || hcloud VPC CreateVpc --cli-region="$REGION" --vpc.name="${NAME}-vpc" --vpc.cidr="192.168.0.0/16")
VPC_ID=$(echo "$VPC_JSON" | jq -r '.vpc.id // .id // empty' 2>/dev/null || true)
if [ -z "$VPC_ID" ]; then
  echo "Could not parse VPC ID. Create a VPC in the console and set VPC_ID env, or check KooCLI output above."
  echo "Then create a subnet and set SUBNET_ID, then re-run with VPC_ID and SUBNET_ID set."
  exit 1
fi
echo "VPC_ID=$VPC_ID"

# 2) Subnet
echo "Creating Subnet..."
SUBNET_JSON=$(hcloud VPC CreateSubnet --cli-region="$REGION" --vpc_id="$VPC_ID" --subnet.name="${NAME}-subnet" --subnet.cidr="192.168.1.0/24" --subnet.gateway_ip="192.168.1.1" -o json 2>/dev/null || hcloud VPC CreateSubnet --cli-region="$REGION" --vpc_id="$VPC_ID" --subnet.name="${NAME}-subnet" --subnet.cidr="192.168.1.0/24" --subnet.gateway_ip="192.168.1.1")
SUBNET_ID=$(echo "$SUBNET_JSON" | jq -r '.subnet.id // .id // empty' 2>/dev/null || true)
if [ -z "$SUBNET_ID" ]; then
  echo "Could not parse Subnet ID. Create subnet in console for VPC $VPC_ID and set SUBNET_ID."
  exit 1
fi
echo "SUBNET_ID=$SUBNET_ID"

# 3) Security group
echo "Creating Security Group..."
SG_JSON=$(hcloud VPC CreateSecurityGroup --cli-region="$REGION" --security_group.name="${NAME}-sg" -o json 2>/dev/null || hcloud VPC CreateSecurityGroup --cli-region="$REGION" --security_group.name="${NAME}-sg")
SG_ID=$(echo "$SG_JSON" | jq -r '.security_group.id // .id // empty' 2>/dev/null || true)
if [ -z "$SG_ID" ]; then
  echo "Could not parse Security Group ID. Create SG in console and set SG_ID."
  exit 1
fi
echo "SG_ID=$SG_ID"

# 4) Security group rules (22, 3000, 4000)
echo "Creating Security Group rules..."
hcloud VPC CreateSecurityGroupRule --cli-region="$REGION" --security_group_id="$SG_ID" --security_group_rule.direction=ingress --security_group_rule.ethertype=IPv4 --security_group_rule.protocol=tcp --security_group_rule.port_range_min=22 --security_group_rule.port_range_max=22 --security_group_rule.remote_ip_prefix="0.0.0.0/0" 2>/dev/null || true
hcloud VPC CreateSecurityGroupRule --cli-region="$REGION" --security_group_id="$SG_ID" --security_group_rule.direction=ingress --security_group_rule.ethertype=IPv4 --security_group_rule.protocol=tcp --security_group_rule.port_range_min=3000 --security_group_rule.port_range_max=3000 --security_group_rule.remote_ip_prefix="0.0.0.0/0" 2>/dev/null || true
hcloud VPC CreateSecurityGroupRule --cli-region="$REGION" --security_group_id="$SG_ID" --security_group_rule.direction=ingress --security_group_rule.ethertype=IPv4 --security_group_rule.protocol=tcp --security_group_rule.port_range_min=4000 --security_group_rule.port_range_max=4000 --security_group_rule.remote_ip_prefix="0.0.0.0/0" 2>/dev/null || true

# 5) Key pair
echo "Creating Key Pair..."
KEY_NAME="${NAME}-keypair"
hcloud ECS NovaCreateKeypair --cli-region="$REGION" --keypair.name="$KEY_NAME" --keypair.public_key="$SSH_PUBLIC_KEY" 2>/dev/null || true
# If key already exists, continue

# 6) EIP (so we can put its address in user_data)
echo "Creating EIP..."
EIP_JSON=$(hcloud EIP CreatePublicIp --cli-region="$REGION" --publicip.type=5_bgp --bandwidth.name="${NAME}-eip-bw" --bandwidth.size=5 --bandwidth.share_type=PER --bandwidth.charge_mode=traffic -o json 2>/dev/null || hcloud EIP CreatePublicIp --cli-region="$REGION" --publicip.type=5_bgp --bandwidth.name="${NAME}-eip-bw" --bandwidth.size=5 --bandwidth.share_type=PER --bandwidth.charge_mode=traffic)
EIP_ID=$(echo "$EIP_JSON" | jq -r '.publicip.id // .id // empty' 2>/dev/null || true)
EIP_ADDR=$(echo "$EIP_JSON" | jq -r '.publicip.public_ip_address // .publicip.address // .address // empty' 2>/dev/null || true)
if [ -z "$EIP_ADDR" ]; then
  echo "Could not parse EIP address. Create EIP in console and set EIP_ADDR, then re-run with EIP_ADDR set and skip EIP create step."
  exit 1
fi
echo "EIP_ID=$EIP_ID EIP_ADDR=$EIP_ADDR"

API_BASE="http://${EIP_ADDR}:4000"

# 7) User data (cloud-init)
echo "Building user_data..."
USER_DATA_CONTENT=$(sed -e "s|__API_BASE__|$API_BASE|g" -e "s|__MAPBOX_TOKEN__|$MAPBOX_TOKEN|g" -e "s|__REPO_URL__|$REPO_URL|g" "$USER_DATA_TPL")
USER_DATA_B64=$(echo "$USER_DATA_CONTENT" | base64 -w 0 2>/dev/null || echo "$USER_DATA_CONTENT" | base64)

# 8) Image and flavor (query or use defaults for af-south-1)
IMAGE_ID="${IMAGE_ID:-}"
FLAVOR_ID="${FLAVOR_ID:-}"
if [ -z "$IMAGE_ID" ]; then
  echo "Listing images (Ubuntu 22.04)..."
  IMG_LIST=$(hcloud IMS ListImages --cli-region="$REGION" -o json 2>/dev/null || true)
  IMAGE_ID=$(echo "$IMG_LIST" | jq -r '.images[] | select(.name | test("Ubuntu 22.04")) | .id' 2>/dev/null | head -1)
fi
if [ -z "$FLAVOR_ID" ]; then
  echo "Listing flavors (1vCPU 2GB)..."
  FLAVOR_LIST=$(hcloud ECS NovaListFlavors --cli-region="$REGION" -o json 2>/dev/null || true)
  FLAVOR_ID=$(echo "$FLAVOR_LIST" | jq -r '.flavors[] | select(.vcpus==1 and .ram==2048) | .id' 2>/dev/null | head -1)
fi
if [ -z "$IMAGE_ID" ] || [ -z "$FLAVOR_ID" ]; then
  echo "Set IMAGE_ID and FLAVOR_ID from console (ECS create page shows them)."
  exit 1
fi

# 9) Create ECS (pay-per-use)
echo "Creating ECS (this may take a minute)..."
# KooCLI param names may vary; use --skeleton on your CLI to confirm. user_data must be base64.
ECS_JSON=$(hcloud ECS CreatePostPaidServers --cli-region="$REGION" \
  --server.name="$NAME" \
  --server.imageRef="$IMAGE_ID" \
  --server.flavorRef="$FLAVOR_ID" \
  --server.vpcid="$VPC_ID" \
  --server.nics.1.subnet_id="$SUBNET_ID" \
  --server.security_groups.1.id="$SG_ID" \
  --server.key_name="$KEY_NAME" \
  --server.user_data="$USER_DATA_B64" \
  --server.root_volume.volumetype=GPSSD \
  --server.root_volume.size=40 \
  --server.extendparam.chargingMode=0 \
  -o json 2>/dev/null || hcloud ECS CreatePostPaidServers --cli-region="$REGION" \
  --server.name="$NAME" \
  --server.imageRef="$IMAGE_ID" \
  --server.flavorRef="$FLAVOR_ID" \
  --server.vpcid="$VPC_ID" \
  --server.nics.1.subnet_id="$SUBNET_ID" \
  --server.security_groups.1.id="$SG_ID" \
  --server.key_name="$KEY_NAME" \
  --server.user_data="$USER_DATA_B64" \
  --server.root_volume.volumetype=GPSSD \
  --server.root_volume.size=40 \
  --server.extendparam.chargingMode=0)

JOB_ID=$(echo "$ECS_JSON" | jq -r '.job_id // .jobId // .id // empty' 2>/dev/null || true)
if [ -z "$JOB_ID" ]; then
  echo "ECS create returned (check for errors above):"
  echo "$ECS_JSON"
  echo "If creation succeeded, bind EIP $EIP_ADDR to the new server in the console (ECS -> Bind EIP)."
  echo "App URL will be: http://${EIP_ADDR}:3000"
  exit 0
fi

echo "Job ID: $JOB_ID. Waiting for server to be created..."
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20; do
  JOB_STATUS=$(hcloud ECS ShowJob --cli-region="$REGION" --job_id="$JOB_ID" -o json 2>/dev/null || true)
  STATUS=$(echo "$JOB_STATUS" | jq -r '.status // empty' 2>/dev/null)
  if [ "$STATUS" = "SUCCESS" ]; then
    SERVER_ID=$(echo "$JOB_STATUS" | jq -r '.entities.server_ids[0] // .entities.sub_jobs[0].entities.server_id // empty' 2>/dev/null)
    break
  fi
  sleep 10
done
if [ -z "$SERVER_ID" ]; then
  echo "Could not get server_id from job. Bind EIP $EIP_ADDR to the new ECS in console (Compute -> ECS -> Bind EIP)."
  echo "App URL: http://${EIP_ADDR}:3000"
  exit 0
fi
echo "SERVER_ID=$SERVER_ID"

# 10) Bind EIP to ECS (need port_id of the server's nic; EIP_ID may be required)
echo "Binding EIP to ECS..."
PORT_JSON=$(hcloud ECS ListServerInterfaces --cli-region="$REGION" --server_id="$SERVER_ID" -o json 2>/dev/null || true)
PORT_ID=$(echo "$PORT_JSON" | jq -r '.interfaceAttachments[0].port_id // .port_id // .[0].port_id // empty' 2>/dev/null || true)
if [ -n "$PORT_ID" ] && [ -n "$EIP_ID" ]; then
  hcloud EIP CreatePublicIpBind --cli-region="$REGION" --publicip_id="$EIP_ID" --port_id="$PORT_ID" 2>/dev/null || \
  hcloud EIP AssociatePublicIp --cli-region="$REGION" --publicip_id="$EIP_ID" --port_id="$PORT_ID" 2>/dev/null || \
  echo "Bind via CLI failed; bind EIP to this ECS in Console (ECS -> Server -> Bind EIP)."
fi

echo ""
echo "=== Deploy submitted ==="
echo "  App URL:  http://${EIP_ADDR}:3000"
echo "  API URL:  http://${EIP_ADDR}:4000"
echo "  SSH:      ssh ubuntu@${EIP_ADDR}"
echo "  First boot (Docker + clone + build) takes ~5–10 minutes. Wait then open the App URL."
