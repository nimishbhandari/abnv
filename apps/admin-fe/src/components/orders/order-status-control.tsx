import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  ApiError,
  ORDER_STATUS_LABELS,
  ORDER_TRANSITIONS,
  formatDateTime,
  type Order,
  type OrderStatus,
} from "@abnv/shared";
import { adminApi } from "../../api/admin-api.ts";
import { Button } from "../ui/button.tsx";
import { StatusPill } from "../ui/status-pill.tsx";
import form from "../ui/form.module.css";
import styles from "./order-status-control.module.css";

/** Move an order to its next status (with an optional note) and show its history. */
export function OrderStatusControl({ order }: { order: Order }) {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");
  const next = ORDER_TRANSITIONS[order.status];
  const mutation = useMutation({
    mutationFn: (status: OrderStatus) => adminApi.setStatus(order.id, { status, note }),
    onSuccess: (updated) => {
      queryClient.setQueryData(["order", order.id], updated);
      void queryClient.invalidateQueries({ queryKey: ["orders"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setNote("");
    },
  });

  function move(status: OrderStatus) {
    const destructive = status === "CANCELLED" || status === "RETURNED";
    if (
      destructive &&
      !window.confirm(
        `Mark ${order.number} as ${ORDER_STATUS_LABELS[status].toLowerCase()}? Stock will be added back.`,
      )
    )
      return;
    mutation.mutate(status);
  }

  return (
    <section className={form.card}>
      <div className={styles.head}>
        <h2>Status</h2>
        <StatusPill status={order.status} />
      </div>

      {next.length > 0 ? (
        <>
          <input
            className={form.input}
            placeholder="Note for the history (optional), e.g. 'Called customer, confirmed'"
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className={styles.buttons}>
            {next.map((status) => (
              <Button
                key={status}
                variant={status === "CANCELLED" || status === "RETURNED" ? "danger" : "primary"}
                disabled={mutation.isPending}
                onClick={() => move(status)}
              >
                Mark {ORDER_STATUS_LABELS[status].toLowerCase()}
              </Button>
            ))}
          </div>
        </>
      ) : (
        <p className={styles.final}>
          This order is {ORDER_STATUS_LABELS[order.status].toLowerCase()} — no further steps.
        </p>
      )}
      {mutation.error && (
        <p className={form.error}>
          {mutation.error instanceof ApiError ? mutation.error.message : "Update failed"}
        </p>
      )}

      <ol className={styles.history}>
        {[...order.events].reverse().map((event) => (
          <li key={event.id}>
            <span className={styles.dot} />
            <div>
              <strong>{ORDER_STATUS_LABELS[event.status]}</strong>
              <small>{formatDateTime(event.createdAt)}</small>
              {event.note && <p>{event.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
