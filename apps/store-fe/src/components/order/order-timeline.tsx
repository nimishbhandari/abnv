import { ORDER_PROGRESS, ORDER_STATUS_LABELS, formatDateTime, type Order } from "@abnv/shared";
import styles from "./order-timeline.module.css";

/** Progress tracker along the happy path, or a clear banner for cancelled/returned orders. */
export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "CANCELLED" || order.status === "RETURNED") {
    return (
      <p className={styles.stopped}>
        This order was {ORDER_STATUS_LABELS[order.status].toLowerCase()}.
      </p>
    );
  }
  const reached = ORDER_PROGRESS.indexOf(order.status);
  const timeOf = (status: string) =>
    order.events.find((event) => event.status === status)?.createdAt;

  return (
    <ol className={styles.timeline}>
      {ORDER_PROGRESS.map((status, index) => {
        const at = timeOf(status);
        const state =
          index < reached ? styles.done : index === reached ? styles.current : styles.todo;
        return (
          <li key={status} className={state}>
            <span className={styles.dot}>{index <= reached ? "✓" : index + 1}</span>
            <div>
              <strong>{ORDER_STATUS_LABELS[status]}</strong>
              {at && <small>{formatDateTime(at)}</small>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
