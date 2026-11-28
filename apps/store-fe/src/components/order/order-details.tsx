import { ORDER_STATUS_LABELS, formatDate, formatPrice, type Order } from "@abnv/shared";
import { OrderTimeline } from "./order-timeline.tsx";
import styles from "./order-details.module.css";

/** Everything a customer wants to know about one order. */
export function OrderDetails({ order }: { order: Order }) {
  const { address } = order;
  return (
    <div className={styles.details}>
      <header className={styles.head}>
        <div>
          <span className={styles.number}>Order {order.number}</span>
          <small>Placed on {formatDate(order.createdAt)}</small>
        </div>
        <span className={styles.status}>{ORDER_STATUS_LABELS[order.status]}</span>
      </header>

      <OrderTimeline order={order} />

      {order.trackingNumber && (
        <p className={styles.tracking}>
          Shipped with <strong>{order.courier || "our courier"}</strong> · Tracking no.{" "}
          <strong>{order.trackingNumber}</strong>
        </p>
      )}

      <div className={styles.grid}>
        <section>
          <h3>Items</h3>
          <ul className={styles.items}>
            {order.items.map((item) => (
              <li key={item.id}>
                <span>
                  {item.productName}{" "}
                  <small>
                    · {item.variantTitle} × {item.quantity}
                  </small>
                </span>
                <strong>{formatPrice(item.unitPrice * item.quantity)}</strong>
              </li>
            ))}
          </ul>
          <dl className={styles.totals}>
            <div>
              <dt>Subtotal</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            {order.discount > 0 && (
              <div>
                <dt>
                  Offers {order.appliedOffers.length > 0 && `(${order.appliedOffers.join(", ")})`}
                </dt>
                <dd>−{formatPrice(order.discount)}</dd>
              </div>
            )}
            <div>
              <dt>Shipping</dt>
              <dd>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</dd>
            </div>
            {order.codFee > 0 && (
              <div>
                <dt>COD fee</dt>
                <dd>{formatPrice(order.codFee)}</dd>
              </div>
            )}
            <div className={styles.total}>
              <dt>Total {order.paymentStatus === "PAID" ? "(paid)" : "(pay on delivery)"}</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
        </section>
        <section>
          <h3>Delivering to</h3>
          <address className={styles.address}>
            <strong>{order.customer.name}</strong>
            <br />
            {address.line1}
            {address.line2 && <>, {address.line2}</>}
            {address.landmark && (
              <>
                <br />
                Near {address.landmark}
              </>
            )}
            <br />
            {address.city}, {address.state} {address.pincode}
            <br />📞 {order.customer.phone}
          </address>
        </section>
      </div>
    </div>
  );
}
