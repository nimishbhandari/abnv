import { ORDER_STATUS_LABELS, type OrderStatus } from "@abnv/shared";
import styles from "./status-pill.module.css";

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className={styles.pill} data-status={status}>
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
