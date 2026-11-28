import type {
  CartLine,
  CartQuote,
  Category,
  CategoryInput,
  DashboardStats,
  Invite,
  ManualOrderInput,
  Offer,
  OfferInput,
  Order,
  OrderDetailsUpdate,
  OrderStatusUpdate,
  Product,
  ProductInput,
  StoreSettings,
  TeamMember,
} from "@abnv/shared";
import { api } from "./client.ts";

export interface OrderPage {
  orders: Order[];
  total: number;
  page: number;
  pageSize: number;
}

export interface OrderQuery {
  status: string;
  q: string;
  page: number;
}

export const adminApi = {
  dashboard: () => api.get<DashboardStats>("/admin/dashboard"),

  orders: ({ status, q, page }: OrderQuery) =>
    api.get<OrderPage>(`/admin/orders?${new URLSearchParams({ status, q, page: String(page) })}`),
  order: (id: string) => api.get<Order>(`/admin/orders/${id}`),
  createOrder: (input: ManualOrderInput) => api.post<Order>("/admin/orders", input),
  quote: (items: CartLine[], couponCode: string | null) =>
    api.post<{ quote: CartQuote }>("/admin/orders/quote", {
      items,
      couponCode,
      paymentMethod: "COD",
    }),
  setStatus: (id: string, update: OrderStatusUpdate) =>
    api.post<Order>(`/admin/orders/${id}/status`, update),
  updateOrder: (id: string, update: OrderDetailsUpdate) =>
    api.patch<Order>(`/admin/orders/${id}`, update),

  products: () => api.get<Product[]>("/admin/products"),
  product: (id: string) => api.get<Product>(`/admin/products/${id}`),
  createProduct: (input: ProductInput) => api.post<Product>("/admin/products", input),
  updateProduct: (id: string, input: ProductInput) =>
    api.put<Product>(`/admin/products/${id}`, input),
  deleteProduct: (id: string) => api.delete(`/admin/products/${id}`),

  categories: () => api.get<Category[]>("/admin/categories"),
  createCategory: (input: CategoryInput) => api.post<Category>("/admin/categories", input),
  updateCategory: (id: string, input: CategoryInput) =>
    api.put<Category>(`/admin/categories/${id}`, input),
  deleteCategory: (id: string) => api.delete(`/admin/categories/${id}`),

  offers: () => api.get<Offer[]>("/admin/offers"),
  createOffer: (input: OfferInput) => api.post<Offer>("/admin/offers", input),
  updateOffer: (id: string, input: OfferInput) => api.put<Offer>(`/admin/offers/${id}`, input),
  deleteOffer: (id: string) => api.delete(`/admin/offers/${id}`),

  team: () => api.get<{ members: TeamMember[]; invites: Invite[] }>("/admin/team"),
  invite: (email: string, role: string) =>
    api.post<{ id: string; link: string }>("/admin/team/invites", { email, role }),
  revokeInvite: (id: string) => api.delete(`/admin/team/invites/${id}`),
  removeMember: (userId: string) => api.delete(`/admin/team/members/${userId}`),

  settings: () => api.get<StoreSettings>("/admin/settings"),
  saveSettings: (settings: StoreSettings) => api.put<StoreSettings>("/admin/settings", settings),
};
