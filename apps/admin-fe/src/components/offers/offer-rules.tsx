import { OFFER_TYPES, OFFER_TYPE_LABELS, type OfferInput } from "@abnv/shared";
import form from "../ui/form.module.css";
import styles from "./offer-rules.module.css";

interface OfferRulesProps {
  draft: OfferInput;
  onChange: (patch: Partial<OfferInput>) => void;
}

const num = (value: string) => Math.max(0, Math.round(Number(value) || 0));

const TYPE_HELP: Record<OfferInput["type"], string> = {
  BUNDLE_PRICE:
    "Customer adds any N eligible items and pays a fixed price for them. Repeats for every N items.",
  BUY_X_GET_Y: "For every X + Y eligible items, the cheapest Y are free.",
  PERCENT_OFF: "A percentage off the eligible items. Usually used with a coupon code.",
  FLAT_OFF: "A fixed rupee amount off. Usually used with a coupon code and a minimum order.",
};

/** The rule itself: offer type and its numbers. */
export function OfferRules({ draft, onChange }: OfferRulesProps) {
  return (
    <section className={form.card}>
      <h2>Rule</h2>
      <div className={styles.types}>
        {OFFER_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={draft.type === type ? styles.typeOn : styles.type}
            onClick={() => onChange({ type })}
          >
            {OFFER_TYPE_LABELS[type]}
          </button>
        ))}
      </div>
      <p className={form.cardHint} style={{ marginTop: 0 }}>
        {TYPE_HELP[draft.type]}
      </p>

      <div className={form.grid}>
        {draft.type === "BUNDLE_PRICE" && (
          <>
            <label className={form.field}>
              Number of items (N)
              <input
                className={form.input}
                type="number"
                min={2}
                value={draft.quantity}
                onChange={(event) => onChange({ quantity: num(event.target.value) })}
              />
            </label>
            <label className={form.field}>
              Bundle price (₹)
              <input
                className={form.input}
                type="number"
                value={draft.bundlePrice}
                onChange={(event) => onChange({ bundlePrice: num(event.target.value) })}
              />
            </label>
          </>
        )}
        {draft.type === "BUY_X_GET_Y" && (
          <>
            <label className={form.field}>
              Buy (X)
              <input
                className={form.input}
                type="number"
                min={1}
                value={draft.buyQuantity}
                onChange={(event) => onChange({ buyQuantity: num(event.target.value) })}
              />
            </label>
            <label className={form.field}>
              Get free (Y)
              <input
                className={form.input}
                type="number"
                min={1}
                value={draft.getQuantity}
                onChange={(event) => onChange({ getQuantity: num(event.target.value) })}
              />
            </label>
          </>
        )}
        {draft.type === "PERCENT_OFF" && (
          <>
            <label className={form.field}>
              Percent off
              <input
                className={form.input}
                type="number"
                min={1}
                max={100}
                value={draft.percent}
                onChange={(event) => onChange({ percent: Math.min(100, num(event.target.value)) })}
              />
            </label>
            <label className={form.field}>
              Max discount (₹) <span className={form.hint}>blank = no cap</span>
              <input
                className={form.input}
                type="number"
                value={draft.maxDiscount ?? ""}
                onChange={(event) =>
                  onChange({ maxDiscount: event.target.value ? num(event.target.value) : null })
                }
              />
            </label>
          </>
        )}
        {draft.type === "FLAT_OFF" && (
          <label className={form.field}>
            Amount off (₹)
            <input
              className={form.input}
              type="number"
              value={draft.amount}
              onChange={(event) => onChange({ amount: num(event.target.value) })}
            />
          </label>
        )}
        <label className={form.field}>
          Minimum order (₹) <span className={form.hint}>0 = none</span>
          <input
            className={form.input}
            type="number"
            value={draft.minSubtotal}
            onChange={(event) => onChange({ minSubtotal: num(event.target.value) })}
          />
        </label>
      </div>
    </section>
  );
}
