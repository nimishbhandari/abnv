export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["COD"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ["UNPAID", "PAID", "REFUNDED"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Where an order came from — admins can log Instagram/WhatsApp orders by hand. */
export const ORDER_SOURCES = ["WEBSITE", "INSTAGRAM", "WHATSAPP", "OFFLINE"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export interface Address {
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
}

export interface OrderItem {
  id: string;
  productId: string | null;
  variantId: string | null;
  productName: string;
  variantTitle: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderEvent {
  id: string;
  status: OrderStatus;
  note: string;
  createdAt: string;
}

export interface Order {
  id: string;
  number: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  source: OrderSource;
  customer: OrderCustomer;
  address: Address;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
  couponCode: string | null;
  appliedOffers: string[];
  notes: string;
  courier: string;
  trackingNumber: string;
  events: OrderEvent[];
  createdAt: string;
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Placed",
  CONFIRMED: "Confirmed",
  PACKED: "Packed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
};

/** The happy path a customer sees as a progress tracker. */
export const ORDER_PROGRESS: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export const ORDER_SOURCE_LABELS: Record<OrderSource, string> = {
  WEBSITE: "Website",
  INSTAGRAM: "Instagram",
  WHATSAPP: "WhatsApp",
  OFFLINE: "Offline",
};
