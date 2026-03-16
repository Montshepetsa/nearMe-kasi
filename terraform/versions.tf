terraform {
  required_version = ">= 1.0"
  required_providers {
    huaweicloud = {
      source  = "huaweicloud/huaweicloud"
      version = ">= 1.40"
    }
  }
}

provider "huaweicloud" {
  region = var.region
  # Auth via environment: HUAWEICLOUD_ACCESS_KEY, HUAWEICLOUD_SECRET_KEY
  # Or set in terraform.tfvars / -var (do not commit secrets)
}
