import { useState, type KeyboardEvent } from "react";
import type { CartQuote } from "@abnv/shared";
import { useCart } from "../../state/use-cart.ts";
import styles from "./coupon-form.module.css";

/** Enter / remove a coupon; the server quote says whether it worked. */
export function CouponForm({ quote }: { quote: CartQuote | null }) {
  const { couponCode, setCouponCode } = useCart();
  const [draft, setDraft] = useState("");

  function apply() {
    if (draft.trim()) setCouponCode(draft.trim().toUpperCase());
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    apply();
  }

  if (couponCode) {
    return (
      <div className={styles.applied}>
        <div>
          <strong>{couponCode}</strong>
          {quote?.couponError ? (
            <p className={styles.error}>{quote.couponError}</p>
          ) : quote?.coupon ? (
            <p>Code applied 🎉</p>
          ) : (
            <p>Checking…</p>
          )}
        </div>
        <button onClick={() => setCouponCode(null)}>Remove</button>
      </div>
    );
  }

  return (
    // Not a <form>: this sits inside the checkout form, and nested forms are invalid HTML.
    <div className={styles.form}>
      <input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Coupon code"
        aria-label="Coupon code"
      />
      <button type="button" onClick={apply}>
        Apply
      </button>
    </div>
  );
}
