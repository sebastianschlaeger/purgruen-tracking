export interface TrackingEvent {
  status: string;
  description: string;
  timestamp: string;
  location?: string;
}

export interface OrderItem {
  title: string;
  quantity: number;
}

export interface TrackingData {
  order_number: string;
  tracking_number: string;
  status: string;
  status_details: string;
  customer_name: string;
  shipping_address: string;
  items: OrderItem[];
  timeline: TrackingEvent[];
}

export interface ShopifyProduct {
  id: string;
  title: string;
  handle: string;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  images: { edges: { node: { url: string; altText: string | null } }[] };
  onlineStoreUrl: string;
}
