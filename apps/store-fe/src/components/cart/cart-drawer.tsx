import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useCartQuote } from "../../hooks/use-cart-quote.ts";
import { useCatalog } from "../../hooks/use-catalog.ts";
import { useCart } from "../../state/use-cart.ts";
import { Button } from "../ui/button.tsx";
import { Icon } from "@abnv/ui";
import { CartLineItem } from "./cart-line-item.tsx";
import { CartPerks } from "./cart-perks.tsx";
import { CartSummary } from "./cart-summary.tsx";
import styles from "./cart-drawer.module.css";

export function CartDrawer() {
  const { lines, isDrawerOpen, closeDrawer, itemCount } = useCart();
  const { catalog } = useCatalog();
  const { quote } = useCartQuote();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [isDrawerOpen, closeDrawer]);

  function go(path: string) {
    closeDrawer();
    void navigate(path);
  }

  return (
    <div
      className={isDrawerOpen ? styles.backdropOpen : styles.backdrop}
      onClick={closeDrawer}
      aria-hidden={!isDrawerOpen}
    >
      <aside
        className={styles.drawer}
        onClick={(event) => event.stopPropagation()}
        aria-label="Your bag"
        role="dialog"
      >
        <header className={styles.head}>
          <h2>
            Your bag <span>{itemCount}</span>
          </h2>
          <button className={styles.close} onClick={closeDrawer} aria-label="Close bag">
            <Icon name="close" />
          </button>
        </header>

        {lines.length === 0 || !catalog ? (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>Your bag is feeling lonely.</p>
            <p>Socks come in pairs. Your bag should too.</p>
            <Button onClick={() => go("/shop")}>Start shopping</Button>
          </div>
        ) : (
          <>
            {quote && (
              <CartPerks
                quote={quote}
                freeShippingThreshold={catalog.settings.freeShippingThreshold}
                onNavigate={closeDrawer}
              />
            )}
            <ul className={styles.lines}>
              {lines.map((line) => (
                <CartLineItem
                  key={line.variantId}
                  line={line}
                  catalog={catalog}
                  onNavigate={closeDrawer}
                />
              ))}
            </ul>
            <footer className={styles.foot}>
              {quote && <CartSummary quote={quote} compact />}
              <Button block size="lg" onClick={() => go("/checkout")}>
                Checkout <Icon name="arrow" size={20} />
              </Button>
              <button className={styles.viewBag} onClick={() => go("/cart")}>
                View bag & apply coupon
              </button>
              <p className={styles.trust}>
                <Icon name="cash" size={16} /> Cash on delivery available
              </p>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
