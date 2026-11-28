import { formatPrice, type CartQuote } from "@abnv/shared";
import styles from "./cart-summary.module.css";

interface CartSummaryProps {
  quote: CartQuote;
  compact?: boolean;
}

/** Subtotal → offers → shipping → total, straight from the server quote. */
export function CartSummary({ quote, compact = false }: CartSummaryProps) {
  const savingsVsMrp = quote.mrpTotal - quote.subtotal + quote.discount;
  return (
    <dl className={compact ? styles.compact : styles.summary}>
      <div>
        <dt>
          Subtotal ({quote.itemCount} {quote.itemCount === 1 ? "item" : "items"})
        </dt>
        <dd>{formatPrice(quote.subtotal)}</dd>
      </div>
      {quote.autoOffer && (
        <div className={styles.offer}>
          <dt>{quote.autoOffer.name}</dt>
          <dd>−{formatPrice(quote.autoOffer.discount)}</dd>
        </div>
      )}
      {quote.coupon && (
        <div className={styles.offer}>
          <dt>Code {quote.coupon.code}</dt>
          <dd>−{formatPrice(quote.coupon.discount)}</dd>
        </div>
      )}
      <div>
        <dt>Shipping</dt>
        <dd>
          {quote.shipping === 0 ? (
            <span className={styles.free}>FREE</span>
          ) : (
            formatPrice(quote.shipping)
          )}
        </dd>
      </div>
      {quote.codFee > 0 && (
        <div>
          <dt>Cash on delivery fee</dt>
          <dd>{formatPrice(quote.codFee)}</dd>
        </div>
      )}
      <div className={styles.total}>
        <dt>Total</dt>
        <dd>{formatPrice(quote.total)}</dd>
      </div>
      {savingsVsMrp > 0 && (
        <p className={styles.savings}>🎉 You're saving {formatPrice(savingsVsMrp)} on this order</p>
      )}
    </dl>
  );
}
