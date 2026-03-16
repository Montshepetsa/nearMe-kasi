variable "region" {
  description = "Huawei Cloud region (e.g. af-south-1 for Johannesburg)"
  type        = string
  default     = "af-south-1"
}

variable "repo_url" {
  description = "Git URL to clone the NearMe Kasi app (e.g. https://github.com/youruser/nearMe-kasi.git). Must be cloneable without auth."
  type        = string
}

variable "mapbox_token" {
  description = "Mapbox map token for the frontend (NEXT_PUBLIC_MAPBOX_TOKEN)"
  type        = string
  sensitive   = true
}

variable "ssh_public_key" {
  description = "SSH public key content for ECS login (e.g. contents of id_rsa.pub)"
  type        = string
  sensitive   = true
}

variable "instance_name" {
  description = "Name for the ECS instance"
  type        = string
  default     = "nearme-kasi"
}

variable "flavor_name" {
  description = "ECS flavor (size). Use a small one to stay under budget (e.g. s6.small.2, s6.medium.2)."
  type        = string
  default     = "s6.small.2"
}
