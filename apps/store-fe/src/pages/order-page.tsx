import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "react-router";
import type { Order } from "@abnv/shared";
import { storeApi } from "../api/store-api.ts";
import { OrderDetails } from "../components/order/order-details.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageState } from "../components/ui/page-state.tsx";
import { useAuth } from "../state/use-auth.ts";
import styles from "./order-page.module.css";

interface OrderLocationState {
  order?: Order;
  justPlaced?: boolean;
}

export function OrderPage() {
  const { number } = useParams();
  const state = (useLocation().state ?? {}) as OrderLocationState;
  const { user } = useAuth();
  const mine = useQuery({
    queryKey: ["my-orders"],
    queryFn: storeApi.myOrders,
    enabled: !!user && !state.order,
  });
  const order =
    state.order?.number === number
      ? state.order
      : mine.data?.find((item) => item.number === number);

  if (!order) {
    if (mine.isLoading) return <PageState loading title="Finding your order…" />;
    return (
      <PageState
        title="Let's find that order"
        message="Track it with your order number and email, or log in to see all your orders."
        action={<ButtonLink to="/track">Track an order</ButtonLink>}
      />
    );
  }

  return (
    <div className={styles.page}>
      {state.justPlaced && (
        <header className={styles.thanks}>
          <span className={styles.burst} aria-hidden="true">
            🧦
          </span>
          <h1>Woohoo, order placed!</h1>
          <p>
            Thanks {order.customer.name.split(" ")[0]}! Note your order number{" "}
            <strong>{order.number}</strong> to track it anytime. Keep the cash ready — your socks
            ship within 24 hours.
          </p>
        </header>
      )}
      <OrderDetails order={order} />
      <div className={styles.actions}>
        <ButtonLink to="/shop" variant="light">
          Keep shopping
        </ButtonLink>
        {user && (
          <ButtonLink to="/account" variant="dark">
            All my orders
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
