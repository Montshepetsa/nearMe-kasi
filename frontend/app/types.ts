export type VendorStatus =
  | "open"
  | "busy"
  | "closingSoon"
  | "soldOut"
  | "closed";

export type MenuItem = {
  id: string;
  name: string;
  price: string;
  unit?: string;
  image_url?: string;
  available?: boolean;
};

export type Vendor = {
  id: string;
  name: string;
  category: string;
  description: string;
  location: { lat: number; lng: number };
  default_hours: string;
  status: VendorStatus;
  status_updated_at: string;
  status_message: string;
  whatsapp_number: string;
  distanceKm?: number;
  products?: string[];
  icon_url?: string;
  menu?: MenuItem[];
};

export type OrderItem = {
  menu_id: string;
  name: string;
  price: string;
  quantity: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "ready_for_pickup"
  | "completed"
  | "cancelled";

export type Order = {
  id: string;
  vendor_id: string;
  customer_name: string;
  customer_phone?: string;
  items: OrderItem[];
  status: OrderStatus;
  pickup_time?: string | null;
  created_at: string;
  notes?: string;
};
