import { Link } from "react-router";
import { formatPrice, type CartQuote } from "@abnv/shared";
import styles from "./cart-perks.module.css";

interface CartPerksProps {
  quote: CartQuote;
  freeShippingThreshold: number;
  onNavigate?: () => void;
}

/** Free-shipping progress bar plus "add N more for <offer>" nudge. */
export function CartPerks({ quote, freeShippingThreshold, onNavigate }: CartPerksProps) {
  const remaining = quote.amountToFreeShipping;
  const progress =
    freeShippingThreshold > 0
      ? Math.min(100, ((freeShippingThreshold - remaining) / freeShippingThreshold) * 100)
      : 100;

  return (
    <div className={styles.perks}>
      <div className={styles.shipping}>
        <p>
          {remaining > 0 ? (
            <>
              Add <strong>{formatPrice(remaining)}</strong> more for <strong>free shipping</strong>
            </>
          ) : (
            <>
              🚚 You've unlocked <strong>free shipping</strong>
            </>
          )}
        </p>
        <div
          className={styles.meter}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
      {quote.nudge && (
        <Link to={`/offers/${quote.nudge.offerId}`} className={styles.nudge} onClick={onNavigate}>
          Add <strong>{quote.nudge.itemsNeeded} more</strong> to get{" "}
          <strong>{quote.nudge.name}</strong> →
        </Link>
      )}
    </div>
  );
}
