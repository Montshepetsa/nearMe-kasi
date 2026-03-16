data "huaweicloud_availability_zones" "az" {}

data "huaweicloud_compute_flavors" "small" {
  availability_zone = data.huaweicloud_availability_zones.az.names[0]
  performance_type  = "normal"
  cpu_core_count    = 1
  memory_size       = 2
}

data "huaweicloud_images_image" "ubuntu" {
  name        = "Ubuntu 22.04 server 64bit"
  most_recent = true
}

resource "huaweicloud_vpc" "vpc" {
  name = "${var.instance_name}-vpc"
  cidr = "192.168.0.0/16"
}

resource "huaweicloud_vpc_subnet" "subnet" {
  name       = "${var.instance_name}-subnet"
  cidr       = "192.168.1.0/24"
  gateway_ip = "192.168.1.1"
  vpc_id     = huaweicloud_vpc.vpc.id
}

resource "huaweicloud_networking_secgroup" "sg" {
  name                = "${var.instance_name}-sg"
  delete_default_rules = true
}

resource "huaweicloud_networking_secgroup_rule" "ssh" {
  security_group_id = huaweicloud_networking_secgroup.sg.id
  direction         = "ingress"
  ethertype         = "IPv4"
  protocol          = "tcp"
  port_range_min    = 22
  port_range_max    = 22
  remote_ip_prefix  = "0.0.0.0/0"
}

resource "huaweicloud_networking_secgroup_rule" "app" {
  security_group_id = huaweicloud_networking_secgroup.sg.id
  direction         = "ingress"
  ethertype         = "IPv4"
  protocol          = "tcp"
  port_range_min    = 3000
  port_range_max    = 3000
  remote_ip_prefix  = "0.0.0.0/0"
}

resource "huaweicloud_networking_secgroup_rule" "api" {
  security_group_id = huaweicloud_networking_secgroup.sg.id
  direction         = "ingress"
  ethertype         = "IPv4"
  protocol          = "tcp"
  port_range_min    = 4000
  port_range_max    = 4000
  remote_ip_prefix  = "0.0.0.0/0"
}

resource "huaweicloud_compute_keypair" "kp" {
  name       = "${var.instance_name}-keypair"
  public_key = var.ssh_public_key
}

resource "huaweicloud_vpc_eip" "eip" {
  publicip {
    type = "5_bgp"
  }
  bandwidth {
    name        = "${var.instance_name}-eip-bandwidth"
    size        = 5
    share_type  = "PER"
    charge_mode = "traffic"
  }
}

resource "huaweicloud_compute_instance_v2" "ecs" {
  name            = var.instance_name
  image_id        = data.huaweicloud_images_image.ubuntu.id
  flavor_id       = length(data.huaweicloud_compute_flavors.small.ids) > 0 ? data.huaweicloud_compute_flavors.small.ids[0] : var.flavor_name
  key_pair        = huaweicloud_compute_keypair.kp.name
  security_groups = [huaweicloud_networking_secgroup.sg.name]
  availability_zone = data.huaweicloud_availability_zones.az.names[0]
  user_data       = base64encode(templatefile("${path.module}/user_data.yaml.tpl", {
    repo_url         = var.repo_url
    mapbox_token     = var.mapbox_token
    api_base         = "http://${huaweicloud_vpc_eip.eip.address}:4000"
  }))

  network {
    uuid = huaweicloud_vpc_subnet.subnet.id
  }
}

resource "huaweicloud_compute_eip_associate" "eip_ecs" {
  public_ip   = huaweicloud_vpc_eip.eip.address
  instance_id = huaweicloud_compute_instance_v2.ecs.id
}
