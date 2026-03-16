# Deploy NearMe Kasi on Huawei Cloud (af-south-1)

This guide prepares you to run the app on [Huawei Cloud International](https://console-intl.huaweicloud.com/console/?region=af-south-1#/home), region **af-south-1** (Africa – Johannesburg).

---

## Deploy with Terraform (no manual console steps)

You can provision the ECS and deploy the app in one go from your machine. No need to click through the console.

### Prerequisites

- [Terraform](https://www.terraform.io/downloads) installed (>= 1.0).
- Huawei Cloud **Access Key** and **Secret Key**: [Console](https://console-intl.huaweicloud.com/iam/#/myCredential) → **My Credentials** → **Access Keys** → Create.
- Your app in a **Git repo** (e.g. GitHub) that the ECS can clone without auth (public repo, or use a deploy key later).
- Your **Mapbox token** and **SSH public key** (e.g. `cat ~/.ssh/id_rsa.pub`).

### Steps

1. **Set Huawei credentials** (do not commit these):

   ```bash
   export HUAWEICLOUD_ACCESS_KEY="your-access-key"
   export HUAWEICLOUD_SECRET_KEY="your-secret-key"
   ```

2. **Configure Terraform**:

   ```bash
   cd terraform
   cp terraform.tfvars.example terraform.tfvars
   # Edit terraform.tfvars: set repo_url, mapbox_token, ssh_public_key
   ```

3. **Apply** (creates VPC, security group, ECS, EIP, and runs cloud-init to install Docker, clone repo, and start the app):

   ```bash
   terraform init
   terraform plan   # optional
   terraform apply  # type yes when prompted
   ```

4. **Wait** a few minutes for cloud-init to finish (Docker install + clone + build). Then open the URL Terraform outputs:

   ```bash
   terraform output app_url
   # Open that URL in your browser
   ```

If the repo is **private**, either make it public for the first deploy or add a deploy key / token to the cloud-init script (e.g. via Terraform variable and `git clone https://<token>@github.com/...`).

The first boot takes **about 5–10 minutes** (Docker install, clone, then `docker compose build`). If `app_url` returns 502 or connection refused, wait a bit and refresh.

To destroy everything later: `terraform destroy`.

---

## Deploy with KooCLI (no Terraform, no console)

You can use **KooCLI** (Huawei Cloud’s CLI, `hcloud`) to create the ECS and run the app from a single script. No Terraform, no manual console steps.

### Prerequisites

- **KooCLI** installed and configured: [Install KooCLI](https://support.huaweicloud.com/intl/en-us/usermanual-hcli/hcli_01_001.html), then run `hcloud configure init` (or set `HUAWEICLOUD_ACCESS_KEY` and `HUAWEICLOUD_SECRET_KEY`).
- **jq** (optional but recommended for parsing JSON): `brew install jq` on macOS.
- Your app in a **public Git repo** (e.g. GitHub).
- Your **Mapbox token** and **SSH public key** (e.g. `~/.ssh/id_rsa.pub`).

### Steps

1. **Set environment variables** (do not commit):

   ```bash
   export REPO_URL="https://github.com/YOUR_USER/nearMe-kasi.git"
   export MAPBOX_TOKEN="pk.eyJ..."
   export SSH_PUBLIC_KEY_FILE=~/.ssh/id_rsa.pub
   export REGION=af-south-1   # optional, default is af-south-1
   ```

2. **Run the deploy script**:

   ```bash
   chmod +x scripts/koocli-deploy.sh
   ./scripts/koocli-deploy.sh
   ```

   The script will create (in order): VPC, subnet, security group (with rules for 22, 3000, 4000), key pair, EIP, ECS with cloud-init (install Docker, clone repo, write `.env`, run `docker compose up --build -d`), and attempt to bind the EIP to the ECS.

3. **If the CLI uses different parameter names** (e.g. for your region or KooCLI version), the script may fail at a step. You can:
   - Run `hcloud ECS CreatePostPaidServers --skeleton` (or the failing service/operation) to see the exact parameters.
   - Create the failing resource in the console once, set the corresponding env var (e.g. `VPC_ID`, `SUBNET_ID`, `SG_ID`, `IMAGE_ID`, `FLAVOR_ID`, `EIP_ADDR`), and re-run so the script skips or reuses it.

4. **Open the app**: after ~5–10 minutes, open the URL the script prints (e.g. `http://<EIP>:3000`).

To **tear down**, delete the ECS, EIP, security group, subnet, and VPC in the console (or via KooCLI delete commands), and delete the key pair if you created it with this script.

---

## Quick deploy (single ECS, manual)

1. **Create an ECS** in [Console](https://console-intl.huaweicloud.com/console/?region=af-south-1#/home) → **Compute** → **Elastic Cloud Server** (af-south-1, Ubuntu 22.04, smallest flavor, e.g. 1 vCPU / 2 GB). Open inbound ports **22**, **3000**, **4000**.
2. **Copy the project** to the ECS (e.g. `git clone` or `scp -r . ubuntu@<ECS-IP>:~/nearMe-kasi`).
3. **SSH in** and run the deploy script:
   ```bash
   cd ~/nearMe-kasi
   chmod +x scripts/deploy-ecs.sh
   ./scripts/deploy-ecs.sh
   ```
   When prompted, edit `.env` and set `NEXT_PUBLIC_API_BASE=http://<YOUR-ECS-PUBLIC-IP>:4000` and `NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...` (your Mapbox token). Save, then press Enter.
4. **Open** `http://<YOUR-ECS-PUBLIC-IP>:3000` in your browser.

---

## What you have

- **Backend**: Node.js (Express) API on port 4000, in-memory data.
- **Frontend**: Next.js 16 app on port 3000; needs `NEXT_PUBLIC_API_BASE` and `NEXT_PUBLIC_MAPBOX_TOKEN` at **build time**.

Containers are defined in `backend/Dockerfile` and `frontend/Dockerfile`. Use them on **ECS** (VMs) or **CCE** (Kubernetes).

---

## Staying within a $100 USD budget

To keep costs under your **$100** credit:

| Do | Don’t |
|----|--------|
| **Use a single ECS** (one VM running Docker Compose) | Avoid **CCE** (Kubernetes) — cluster + nodes often exceed $100/month |
| **Pick the smallest ECS that runs both containers** — e.g. **1 vCPU, 2 GB RAM** or **2 vCPU, 4 GB RAM** | Don’t add a managed database (RDS) yet — backend is in-memory; DB adds recurring cost |
| **Use pay-as-you-use** at first so you only pay for actual hours (or **monthly** if 24/7 is cheaper in the calculator) | Don’t enable extra services (load balancer, WAF, etc.) unless you need them |
| **Check the [Price Calculator](https://www.huaweicloud.com/intl/en-us/pricing/calculator-old.html)** for **af-south-1** before creating resources | Don’t leave unused ECS or disks running — delete or stop when not in use |
| **Limit outbound bandwidth** or set a billing alert in **Billing Center** so traffic doesn’t surprise you | — |

Rough ballpark (confirm in the calculator): a small ECS (1–2 vCPU, 2–4 GB) in af-south-1 can be in the **~$15–40/month** range depending on flavor and billing. That should keep you under $100 for at least 2–3 months of 24/7 run, or longer if you use the smallest spec or stop the VM when not needed.

---

## Option A: ECS (Elastic Cloud Server) — single VM (recommended for &lt;$100)

Good for a first deployment: one Linux VM running Docker. This is the **cheapest** option.

### 1. Create an ECS in af-south-1

1. In [Huawei Cloud Console](https://console-intl.huaweicloud.com/console/?region=af-south-1#/home), go to **Compute** → **Elastic Cloud Server**.
2. Create an ECS in **af-south-1**:
   - Image: **Ubuntu 22.04** (or another Linux with Docker support).
   - Flavor: **smallest that fits both containers** — e.g. **1 vCPU, 2 GB RAM** (or 2 vCPU, 4 GB if 1 vCPU isn’t available). Check the [Price Calculator](https://www.huaweicloud.com/intl/en-us/pricing/calculator-old.html) to stay under budget.
   - Configure security group: allow **inbound** TCP **22** (SSH), **3000** (frontend), **4000** (API).
   - Set key pair or password for SSH.

### 2. Install Docker on the ECS

SSH into the ECS and install Docker (if not pre-installed):

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# log out and back in, or: newgrp docker
```

### 3. Build and run with Docker Compose

On your **local machine**, build images and push to a registry, **or** clone the repo on the ECS and build there.

**Option 3a – Build on the ECS (simplest)**

- Clone the repo onto the ECS (or copy files via SCP).
- Create `.env` on the ECS (see below).
- From the project root on the ECS:

```bash
cd /path/to/nearMe-kasi
cp .env.example .env
# Edit .env: set NEXT_PUBLIC_API_BASE to your API URL (e.g. http://<ECS-PUBLIC-IP>:4000)
#            set NEXT_PUBLIC_MAPBOX_TOKEN to your Mapbox token

docker compose --env-file .env up --build -d
```

**Option 3b – Push images to SWR and run on ECS**

- In Huawei Cloud: **Software Repository for Container (SWR)** → create a **namespace** and **repository** in **af-south-1**.
- Log in from your machine (or from the ECS):

```bash
docker login -u <region>@<AK> -p <SK> swr.af-south-1.myhuaweicloud.com
```

- Build, tag, and push (replace `<namespace>/<repo>` with your SWR path):

```bash
# Backend
docker build -t swr.af-south-1.myhuaweicloud.com/<namespace>/nearme-kasi-api:latest ./backend
docker push swr.af-south-1.myhuaweicloud.com/<namespace>/nearme-kasi-api:latest

# Frontend (set build args to your deployed API URL and Mapbox token)
docker build -t swr.af-south-1.myhuaweicloud.com/<namespace>/nearme-kasi-web:latest \
  --build-arg NEXT_PUBLIC_API_BASE=https://api.yourdomain.com \
  --build-arg NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ... \
  ./frontend
docker push swr.af-south-1.myhuaweicloud.com/<namespace>/nearme-kasi-web:latest
```

- On the ECS, create a simple `docker-compose.yml` (or use `docker run`) that pulls these images and set `NEXT_PUBLIC_API_BASE` to the public URL of your API (e.g. `https://api.yourdomain.com` or `http://<ECS-IP>:4000`).

### 4. Environment variables on ECS

Create `.env` in the project root (or set in Compose / run command):

```env
# API base URL as seen by the browser (use ECS public IP or domain)
NEXT_PUBLIC_API_BASE=http://<YOUR-ECS-PUBLIC-IP>:4000
# Or with a domain and reverse proxy:
# NEXT_PUBLIC_API_BASE=https://api.yourdomain.com

NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...
```

Rebuild the frontend image after any change to `NEXT_PUBLIC_*` (they are baked in at build time).

### 5. (Optional) Reverse proxy and HTTPS

- Attach a **domain** to the ECS (DNS A record).
- Install **Nginx** (or Caddy) on the ECS as a reverse proxy:
  - Frontend: `https://yourdomain.com` → `http://127.0.0.1:3000`
  - API: `https://api.yourdomain.com` → `http://127.0.0.1:4000`
- Use **SSL certificate** (e.g. Let’s Encrypt or Huawei’s certificate service).

Then set `NEXT_PUBLIC_API_BASE=https://api.yourdomain.com` and rebuild the frontend image.

---

## Option B: CCE (Cloud Container Engine) — Kubernetes

Use this if you prefer Kubernetes or plan to scale. **Note:** CCE (cluster + worker nodes) usually costs more than a single ECS; for a **$100 budget**, prefer Option A.

### 1. Create a CCE cluster in af-south-1

1. In Console go to **Containers** → **Cloud Container Engine**.
2. Create a cluster in **af-south-1** (e.g. 1 node, 4 vCPU, 8 GB RAM).

### 2. Push images to SWR

- Create SWR **namespace** and **repositories** in **af-south-1**.
- Build and push as in Option A (3b) so CCE can pull from SWR.

### 3. Deploy to CCE

- Create two **Deployments** (api and web) and **Services** (LoadBalancer or NodePort).
- For the **web** deployment, set build-time env (or use a CI job) so `NEXT_PUBLIC_API_BASE` points to the API service URL (e.g. internal CCE service or public load balancer).
- Expose the web service (and optionally the API) via a **LoadBalancer** or **Ingress** so users can reach the app.

Detailed steps: [Deploy application in CCE](https://support.huaweicloud.com/intl/en-us/qs-cce/cce_qs_0001.html), [Pull image from SWR](https://support.huaweicloud.com/intl/en-us/qs-swr/swr_qs_003.html).

---

## Checklist before go-live

- [ ] **NEXT_PUBLIC_API_BASE** set to the **public** API URL (browser must reach it; CORS is enabled on the backend).
- [ ] **NEXT_PUBLIC_MAPBOX_TOKEN** set at frontend build time.
- [ ] Security group / firewall allows TCP **3000** (web) and **4000** (API), and **22** if you use SSH.
- [ ] Backend data is in-memory; after restart, data resets. For persistence, add a database and change the API later.

---

## Local test (Docker Compose)

```bash
cp .env.example .env
# Edit .env: NEXT_PUBLIC_API_BASE=http://localhost:4000, NEXT_PUBLIC_MAPBOX_TOKEN=pk.eyJ...
docker compose --env-file .env up --build
```

- App: http://localhost:3000  
- API: http://localhost:4000  
