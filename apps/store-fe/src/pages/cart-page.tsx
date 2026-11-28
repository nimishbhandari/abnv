import { CartLineItem } from "../components/cart/cart-line-item.tsx";
import { CartPerks } from "../components/cart/cart-perks.tsx";
import { CartSummary } from "../components/cart/cart-summary.tsx";
import { CouponForm } from "../components/cart/coupon-form.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageState } from "../components/ui/page-state.tsx";
import { useCartQuote } from "../hooks/use-cart-quote.ts";
import { useCatalog } from "../hooks/use-catalog.ts";
import { useCart } from "../state/use-cart.ts";
import styles from "./cart-page.module.css";

export function CartPage() {
  const { catalog } = useCatalog();
  const { lines } = useCart();
  const { quote } = useCartQuote();
  if (!catalog) return null;

  if (lines.length === 0) {
    return (
      <PageState
        title="Your bag is empty"
        message="Socks come in pairs. Your bag should too."
        action={<ButtonLink to="/shop">Find your pair</ButtonLink>}
      />
    );
  }

  return (
    <div className={styles.page}>
      <h1>Your bag</h1>
      <div className={styles.layout}>
        <section className={styles.lines}>
          {quote && (
            <CartPerks
              quote={quote}
              freeShippingThreshold={catalog.settings.freeShippingThreshold}
            />
          )}
          <ul>
            {lines.map((line) => (
              <CartLineItem key={line.variantId} line={line} catalog={catalog} />
            ))}
          </ul>
        </section>
        <aside className={styles.side}>
          <h2>Order summary</h2>
          <CouponForm quote={quote} />
          {quote && <CartSummary quote={quote} />}
          <ButtonLink to="/checkout" size="lg" block>
            Checkout →
          </ButtonLink>
          <ButtonLink to="/shop" variant="light" block>
            Keep shopping
          </ButtonLink>
        </aside>
      </div>
    </div>
  );
}
