import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { ApiError, formatPrice } from "@abnv/shared";
import { SockStack } from "@abnv/ui";
import { storeApi } from "../api/store-api.ts";
import { CartSummary } from "../components/cart/cart-summary.tsx";
import { CouponForm } from "../components/cart/coupon-form.tsx";
import { Button } from "../components/ui/button.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { Icon } from "@abnv/ui";
import { PageState } from "../components/ui/page-state.tsx";
import { TextField } from "../components/ui/text-field.tsx";
import { INDIAN_STATES } from "../content/indian-states.ts";
import { useCartQuote } from "../hooks/use-cart-quote.ts";
import { useCatalog } from "../hooks/use-catalog.ts";
import { useCheckoutForm } from "../hooks/use-checkout-form.ts";
import { useAuth } from "../state/use-auth.ts";
import { useCart } from "../state/use-cart.ts";
import fieldStyles from "../components/ui/text-field.module.css";
import styles from "./checkout-page.module.css";

export function CheckoutPage() {
  const { catalog } = useCatalog();
  const { lines, couponCode, clear } = useCart();
  const { quote } = useCartQuote();
  const { user } = useAuth();
  const { draft, errors, set, build } = useCheckoutForm();
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const placeOrder = useMutation({
    mutationFn: storeApi.placeOrder,
    onSuccess: (order) => {
      clear();
      void queryClient.invalidateQueries({ queryKey: ["catalog"] });
      void navigate(`/orders/${order.number}`, { state: { order, justPlaced: true } });
    },
    onError: (error) =>
      setServerError(error instanceof ApiError ? error.message : "Could not place the order."),
  });

  if (!catalog) return null;
  if (lines.length === 0 && !placeOrder.isSuccess) {
    return (
      <PageState
        title="Nothing to check out yet"
        message="Add a few pairs to your bag first."
        action={<ButtonLink to="/shop">Shop socks</ButtonLink>}
      />
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setServerError("");
    const input = build(lines, couponCode);
    if (input) {
      placeOrder.mutate(input);
      return;
    }
    // On phones the first error can be far above the button: bring it into view.
    requestAnimationFrame(() => {
      const firstError = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      firstError?.focus({ preventScroll: true });
    });
  }

  return (
    <form className={styles.page} onSubmit={submit} noValidate>
      <div className={styles.main}>
        <h1>Checkout</h1>
        {!user && (
          <p className={styles.login}>
            Have an account? <Link to="/login?next=/checkout">Log in</Link> for faster checkout and
            order history. Or just continue as a guest.
          </p>
        )}

        <section className={styles.card}>
          <h2>
            <span>1</span> Contact
          </h2>
          <div className={styles.grid}>
            <TextField
              label="Full name"
              value={draft.name}
              onChange={(value) => set("name", value)}
              error={errors.name}
              autoComplete="name"
              className={styles.full}
            />
            <TextField
              label="Email"
              type="email"
              value={draft.email}
              onChange={(value) => set("email", value)}
              error={errors.email}
              autoComplete="email"
              hint="For order updates"
            />
            <TextField
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              value={draft.phone}
              onChange={(value) => set("phone", value)}
              error={errors.phone}
              autoComplete="tel-national"
              hint="Our courier will call this"
            />
          </div>
        </section>

        <section className={styles.card}>
          <h2>
            <span>2</span> Delivery address
          </h2>
          <div className={styles.grid}>
            <TextField
              label="House / flat, street"
              value={draft.line1}
              onChange={(value) => set("line1", value)}
              error={errors.line1}
              autoComplete="address-line1"
              className={styles.full}
            />
            <TextField
              label="Area, colony (optional)"
              value={draft.line2}
              onChange={(value) => set("line2", value)}
              autoComplete="address-line2"
              className={styles.full}
            />
            <TextField
              label="Landmark (optional)"
              value={draft.landmark}
              onChange={(value) => set("landmark", value)}
            />
            <TextField
              label="Pincode"
              inputMode="numeric"
              maxLength={6}
              value={draft.pincode}
              onChange={(value) => set("pincode", value.replace(/\D/g, ""))}
              error={errors.pincode}
              autoComplete="postal-code"
            />
            <TextField
              label="City"
              value={draft.city}
              onChange={(value) => set("city", value)}
              error={errors.city}
              autoComplete="address-level2"
            />
            <label className={fieldStyles.field}>
              <span className={fieldStyles.label}>State</span>
              <select
                className={errors.state ? fieldStyles.inputError : fieldStyles.input}
                value={draft.state}
                aria-invalid={!!errors.state}
                onChange={(event) => set("state", event.target.value)}
                autoComplete="address-level1"
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((state) => (
                  <option key={state}>{state}</option>
                ))}
              </select>
              {errors.state && <span className={fieldStyles.error}>{errors.state}</span>}
            </label>
          </div>
        </section>

        <section className={styles.card}>
          <h2>
            <span>3</span> Payment
          </h2>
          <label className={styles.payment}>
            <input type="radio" checked readOnly name="payment" />
            <Icon name="cash" />
            <div>
              <strong>Cash on delivery</strong>
              <p>Pay in cash or UPI when your socks arrive.</p>
            </div>
          </label>
          <p className={styles.soon}>Online payments (UPI, cards) are coming soon.</p>
          <TextField
            label="Order note (optional)"
            value={draft.notes}
            onChange={(value) => set("notes", value)}
            placeholder="Gift wrap? Delivery instructions?"
          />
        </section>
      </div>

      <aside className={styles.side}>
        <h2>Your order</h2>
        <ul className={styles.items}>
          {lines.map((line) => {
            const found = catalog.variantIndex.get(line.variantId);
            if (!found) return null;
            const variant = found.product.variants[found.variantIndex];
            return (
              <li key={line.variantId}>
                <div className={styles.thumb}>
                  <SockStack
                    art={found.product.art}
                    length={found.product.length}
                    count={variant.packSize}
                  />
                  <span>{line.quantity}</span>
                </div>
                <div>
                  <strong>{found.product.name}</strong>
                  <small>{variant.title}</small>
                </div>
                <span>{formatPrice(variant.price * line.quantity)}</span>
              </li>
            );
          })}
        </ul>
        <CouponForm quote={quote} />
        {quote && <CartSummary quote={quote} />}
        {serverError && (
          <p className={styles.error} role="alert">
            {serverError}
          </p>
        )}
        <Button type="submit" size="lg" block disabled={placeOrder.isPending || !quote}>
          {placeOrder.isPending
            ? "Placing order…"
            : `Place order${quote ? ` · ${formatPrice(quote.total)}` : ""}`}
        </Button>
        <p className={styles.fine}>
          By placing the order you agree to our <Link to="/info/terms">terms</Link>.
        </p>
      </aside>
    </form>
  );
}
