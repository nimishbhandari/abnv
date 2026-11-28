import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import {
  ApiError,
  ORDER_SOURCES,
  ORDER_SOURCE_LABELS,
  PAYMENT_STATUSES,
  formatPrice,
  manualOrderSchema,
  type CartLine,
  type OrderSource,
  type PaymentStatus,
} from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { OrderItemsPicker } from "../components/orders/order-items-picker.tsx";
import { Button } from "../components/ui/button.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import styles from "./new-order-page.module.css";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  line1: "",
  line2: "",
  landmark: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};
type Draft = typeof EMPTY;

/** Log an order that came in over Instagram, WhatsApp or in person. Stock and totals work like a website order. */
export function NewOrderPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const products = useQuery({ queryKey: ["products"], queryFn: adminApi.products });
  const [lines, setLines] = useState<CartLine[]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [source, setSource] = useState<OrderSource>("INSTAGRAM");
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("UNPAID");
  const [couponCode, setCouponCode] = useState("");
  const [error, setError] = useState("");

  const quote = useQuery({
    queryKey: ["admin-quote", lines, couponCode],
    queryFn: () => adminApi.quote(lines, couponCode || null),
    enabled: lines.length > 0,
    placeholderData: keepPreviousData,
  });

  const create = useMutation({
    mutationFn: adminApi.createOrder,
    onSuccess: (order) => {
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      void navigate(`/orders/${order.id}`);
    },
    onError: (failure) =>
      setError(failure instanceof ApiError ? failure.message : "Could not create the order"),
  });

  const field = (
    key: keyof Draft,
    label: string,
    extra?: { full?: boolean; placeholder?: string },
  ) => (
    <label className={`${form.field} ${extra?.full ? form.full : ""}`}>
      {label}
      <input
        className={form.input}
        value={draft[key]}
        placeholder={extra?.placeholder}
        onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
      />
    </label>
  );

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const parsed = manualOrderSchema.safeParse({
      items: lines,
      couponCode: couponCode || null,
      paymentMethod: "COD",
      source,
      paymentStatus,
      notes: draft.notes,
      customer: {
        name: draft.name,
        email: draft.email,
        phone: draft.phone.replace(/\D/g, "").slice(-10),
      },
      address: {
        line1: draft.line1,
        line2: draft.line2,
        landmark: draft.landmark,
        city: draft.city,
        state: draft.state,
        pincode: draft.pincode,
      },
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }
    create.mutate(parsed.data);
  }

  const q = quote.data?.quote;
  return (
    <form onSubmit={submit}>
      <PageHeader
        back={{ to: "/orders", label: "Orders" }}
        title="Add an order"
        subtitle="For orders from Instagram, WhatsApp or in person. Stock is reserved just like a website order."
      />
      <div className={styles.layout}>
        <div className={styles.column}>
          <OrderItemsPicker products={products.data ?? []} lines={lines} onChange={setLines} />
          <section className={form.card}>
            <h2>Customer & address</h2>
            <div className={form.grid}>
              {field("name", "Name", { full: true })}
              {field("phone", "Mobile (10 digits)")}
              {field("email", "Email", { placeholder: "needed for order tracking" })}
              {field("line1", "House / street", { full: true })}
              {field("line2", "Area", { full: true })}
              {field("city", "City")}
              {field("state", "State")}
              {field("pincode", "Pincode")}
              {field("landmark", "Landmark")}
              {field("notes", "Notes", { full: true })}
            </div>
          </section>
        </div>

        <aside className={`${form.card} ${styles.side}`}>
          <h2>Summary</h2>
          <label className={form.field}>
            Came from
            <select
              className={form.input}
              value={source}
              onChange={(event) => setSource(event.target.value as OrderSource)}
            >
              {ORDER_SOURCES.map((item) => (
                <option key={item} value={item}>
                  {ORDER_SOURCE_LABELS[item]}
                </option>
              ))}
            </select>
          </label>
          <label className={form.field}>
            Payment
            <select
              className={form.input}
              value={paymentStatus}
              onChange={(event) => setPaymentStatus(event.target.value as PaymentStatus)}
            >
              {PAYMENT_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item === "UNPAID" ? "Cash on delivery (unpaid)" : item.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <label className={form.field}>
            Coupon code
            <input
              className={form.input}
              value={couponCode}
              onChange={(event) => setCouponCode(event.target.value.toUpperCase())}
            />
          </label>
          {q && (
            <dl className={styles.totals}>
              <div>
                <dt>Subtotal</dt>
                <dd>{formatPrice(q.subtotal)}</dd>
              </div>
              {q.discount > 0 && (
                <div>
                  <dt>Discount</dt>
                  <dd>−{formatPrice(q.discount)}</dd>
                </div>
              )}
              <div>
                <dt>Shipping</dt>
                <dd>{q.shipping ? formatPrice(q.shipping) : "Free"}</dd>
              </div>
              <div className={styles.total}>
                <dt>Total</dt>
                <dd>{formatPrice(q.total)}</dd>
              </div>
              {q.couponError && <p className={form.error}>{q.couponError}</p>}
            </dl>
          )}
          {error && <p className={form.error}>{error}</p>}
          <Button type="submit" disabled={create.isPending || lines.length === 0}>
            {create.isPending ? "Creating…" : "Create order"}
          </Button>
        </aside>
      </div>
    </form>
  );
}
