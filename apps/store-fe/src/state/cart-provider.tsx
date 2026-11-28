import { useMemo, useState, type ReactNode } from "react";
import type { CartLine } from "@abnv/shared";
import { usePersistedState } from "../hooks/use-persisted-state.ts";
import { CartContext, type CartState } from "./cart-context.ts";

const MAX_PER_LINE = 20;

/** Bag contents live in localStorage; prices always come from the API quote. */
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = usePersistedState<CartLine[]>("abnv.cart", []);
  const [couponCode, setCouponCode] = usePersistedState<string | null>("abnv.coupon", null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);

  const value = useMemo<CartState>(() => {
    const setQuantity = (variantId: string, quantity: number) =>
      setLines((current) =>
        quantity <= 0
          ? current.filter((line) => line.variantId !== variantId)
          : current.map((line) =>
              line.variantId === variantId
                ? { ...line, quantity: Math.min(MAX_PER_LINE, quantity) }
                : line,
            ),
      );

    return {
      lines,
      couponCode,
      itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
      isDrawerOpen,
      add: (variantId, quantity = 1) => {
        setLines((current) => {
          const existing = current.find((line) => line.variantId === variantId);
          if (!existing) return [...current, { variantId, quantity }];
          return current.map((line) =>
            line.variantId === variantId
              ? { ...line, quantity: Math.min(MAX_PER_LINE, line.quantity + quantity) }
              : line,
          );
        });
        setDrawerOpen(true);
      },
      setQuantity,
      remove: (variantId) => setQuantity(variantId, 0),
      clear: () => {
        setLines([]);
        setCouponCode(null);
      },
      setCouponCode,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
    };
  }, [lines, couponCode, isDrawerOpen, setLines, setCouponCode]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
