import { createContext } from "react";
import type { CartLine } from "@abnv/shared";

export interface CartState {
  lines: CartLine[];
  couponCode: string | null;
  itemCount: number;
  isDrawerOpen: boolean;
  add: (variantId: string, quantity?: number) => void;
  setQuantity: (variantId: string, quantity: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  setCouponCode: (code: string | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const CartContext = createContext<CartState | null>(null);
