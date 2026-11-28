import { useQuery } from "@tanstack/react-query";
import { Link, Navigate } from "react-router";
import { ORDER_STATUS_LABELS, formatDate, formatPrice } from "@abnv/shared";
import { storeApi } from "../api/store-api.ts";
import { Button } from "../components/ui/button.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageState } from "../components/ui/page-state.tsx";
import { useAuth } from "../state/use-auth.ts";
import styles from "./account-page.module.css";

export function AccountPage() {
  const { user, isLoading, signOut } = useAuth();
  const orders = useQuery({ queryKey: ["my-orders"], queryFn: storeApi.myOrders, enabled: !!user });

  if (isLoading) return <PageState loading title="Loading your account…" />;
  if (!user) return <Navigate to="/login?next=/account" replace />;

  return (
    <div className={styles.page}>
      <header className={styles.head}>
        <div>
          <p className={styles.eyebrow}>My account</p>
          <h1>Hey {user.name ? user.name.split(" ")[0] : "there"} 👋</h1>
          <p>{user.email}</p>
        </div>
        <Button variant="light" onClick={signOut}>
          Log out
        </Button>
      </header>

      <section>
        <h2 className={styles.title}>Your orders</h2>
        {orders.isLoading ? (
          <PageState loading title="Fetching orders…" />
        ) : orders.data && orders.data.length > 0 ? (
          <ul className={styles.orders}>
            {orders.data.map((order) => (
              <li key={order.id}>
                <Link to={`/orders/${order.number}`} className={styles.order}>
                  <div>
                    <strong>{order.number}</strong>
                    <small>
                      {formatDate(order.createdAt)} ·{" "}
                      {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                    </small>
                  </div>
                  <span className={styles.status} data-status={order.status}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                  <strong>{formatPrice(order.total)}</strong>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <PageState
            title="No orders yet"
            message="Your future favourite socks are waiting."
            action={<ButtonLink to="/shop">Start shopping</ButtonLink>}
          />
        )}
      </section>
    </div>
  );
}
