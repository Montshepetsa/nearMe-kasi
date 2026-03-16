output "app_url" {
  description = "Open this URL in your browser for the NearMe Kasi app"
  value       = "http://${huaweicloud_vpc_eip.eip.address}:3000"
}

output "api_url" {
  description = "API base URL (used by the frontend)"
  value       = "http://${huaweicloud_vpc_eip.eip.address}:4000"
}

output "ecs_public_ip" {
  description = "ECS public IP (same as EIP)"
  value       = huaweicloud_vpc_eip.eip.address
}

output "ssh_command" {
  description = "SSH into the ECS (use the key pair private key)"
  value       = "ssh ubuntu@${huaweicloud_vpc_eip.eip.address}"
}
