import type {
  CartLine,
  CartQuote,
  Category,
  CheckoutInput,
  Offer,
  Order,
  Product,
  StoreSettings,
} from "@abnv/shared";
import { api } from "./client.ts";

export interface Catalog {
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
  offers: Offer[];
}

export interface QuoteResponse {
  quote: CartQuote | null;
}

export const storeApi = {
  catalog: () => api.get<Catalog>("/store/catalog"),
  quote: (items: CartLine[], couponCode: string | null) =>
    api.post<QuoteResponse>("/store/cart/quote", { items, couponCode, paymentMethod: "COD" }),
  placeOrder: (input: CheckoutInput) => api.post<Order>("/store/orders", input),
  myOrders: () => api.get<Order[]>("/store/orders"),
  trackOrder: (number: string, email: string) =>
    api.post<Order>("/store/orders/track", { number, email }),
  authConfig: () => api.get<{ googleClientId: string | null }>("/auth/config"),
};
