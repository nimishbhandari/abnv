export const MEMBER_ROLES = ["OWNER", "ADMIN", "STAFF"] as const;
/** OWNER manages the team; ADMIN manages catalog, offers and orders; STAFF handles orders only. */
export type MemberRole = (typeof MEMBER_ROLES)[number];

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  hasPassword: boolean;
}

export interface Membership {
  companyId: string;
  companySlug: string;
  companyName: string;
  role: MemberRole;
}

export interface AuthResponse {
  token: string;
  user: User;
  memberships: Membership[];
}

export interface TeamMember {
  userId: string;
  email: string;
  name: string;
  role: MemberRole;
  joinedAt: string;
}

export interface Invite {
  id: string;
  email: string;
  role: MemberRole;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  announcements: string[];
  shippingFee: number;
  freeShippingThreshold: number;
  codFee: number;
  supportEmail: string;
  supportPhone: string;
  instagram: string;
}

export interface DashboardStats {
  ordersToday: number;
  revenueToday: number;
  revenue30d: number;
  orders30d: number;
  pendingOrders: number;
  averageOrderValue: number;
  lowStock: { productName: string; variantTitle: string; stock: number }[];
  statusCounts: { status: string; count: number }[];
  dailyRevenue: { date: string; revenue: number; orders: number }[];
}
