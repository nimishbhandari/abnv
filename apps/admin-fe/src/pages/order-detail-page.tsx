import { useQuery } from "@tanstack/react-query";
import { useParams } from "react-router";
import { ORDER_SOURCE_LABELS, formatDateTime, formatPrice } from "@abnv/shared";
import { adminApi } from "../api/admin-api.ts";
import { OrderShippingForm } from "../components/orders/order-shipping-form.tsx";
import { OrderStatusControl } from "../components/orders/order-status-control.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import table from "../components/ui/table.module.css";
import styles from "./order-detail-page.module.css";

export function OrderDetailPage() {
  const { id = "" } = useParams();
  const query = useQuery({ queryKey: ["order", id], queryFn: () => adminApi.order(id) });
  const order = query.data;

  if (query.error) return <p className={form.error}>Order not found.</p>;
  if (!order) return <p>Loading…</p>;

  const { address, customer } = order;
  const whatsapp = `https://wa.me/91${customer.phone}?text=${encodeURIComponent(`Hi ${customer.name.split(" ")[0]}, this is abnv about your order ${order.number}.`)}`;

  return (
    <>
      <PageHeader
        back={{ to: "/orders", label: "Orders" }}
        title={order.number}
        subtitle={`${formatDateTime(order.createdAt)} · ${ORDER_SOURCE_LABELS[order.source]} · ${order.paymentMethod}`}
      />
      <div className={styles.layout}>
        <div className={styles.column}>
          <section className={form.card}>
            <h2>Items</h2>
            <div className={table.wrap}>
              <table className={table.table}>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className={table.strong}>{item.productName}</div>
                        <div className={table.muted}>{item.variantTitle}</div>
                      </td>
                      <td className={table.num}>
                        {formatPrice(item.unitPrice)} × {item.quantity}
                      </td>
                      <td className={`${table.num} ${table.strong}`}>
                        {formatPrice(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className={styles.totals}>
              <div>
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div>
                  <dt>
                    Discount{" "}
                    {order.appliedOffers.length > 0 && (
                      <small>({order.appliedOffers.join(" + ")})</small>
                    )}
                  </dt>
                  <dd>−{formatPrice(order.discount)}</dd>
                </div>
              )}
              <div>
                <dt>Shipping</dt>
                <dd>{order.shipping ? formatPrice(order.shipping) : "Free"}</dd>
              </div>
              {order.codFee > 0 && (
                <div>
                  <dt>COD fee</dt>
                  <dd>{formatPrice(order.codFee)}</dd>
                </div>
              )}
              <div className={styles.total}>
                <dt>Total · {order.paymentStatus.toLowerCase()}</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>
          <OrderShippingForm key={order.id + order.status} order={order} />
        </div>

        <div className={styles.column}>
          <section className={form.card}>
            <h2>Customer</h2>
            <div className={styles.customer}>
              <strong>{customer.name}</strong>
              <a href={`mailto:${customer.email}`}>{customer.email}</a>
              <a href={`tel:+91${customer.phone}`}>+91 {customer.phone}</a>
              <a href={whatsapp} target="_blank" rel="noreferrer" className={styles.whatsapp}>
                Message on WhatsApp →
              </a>
            </div>
            <address className={styles.address}>
              {address.line1}
              {address.line2 && <>, {address.line2}</>}
              {address.landmark && (
                <>
                  <br />
                  Near {address.landmark}
                </>
              )}
              <br />
              {address.city}, {address.state} – {address.pincode}
            </address>
          </section>
          <OrderStatusControl order={order} />
        </div>
      </div>
    </>
  );
}
