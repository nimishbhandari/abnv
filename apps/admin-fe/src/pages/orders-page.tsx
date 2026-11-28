import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { ORDER_STATUSES, ORDER_STATUS_LABELS } from "@abnv/shared";
import { Icon } from "@abnv/ui";
import { adminApi } from "../api/admin-api.ts";
import { OrdersTable } from "../components/orders/orders-table.tsx";
import { Button } from "../components/ui/button.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import form from "../components/ui/form.module.css";
import styles from "./orders-page.module.css";

export function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const page = Number(params.get("page")) || 1;
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [q, setQ] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const orders = useQuery({
    queryKey: ["orders", status, q, page],
    queryFn: () => adminApi.orders({ status, q, page }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    setParams(merged, { replace: true });
  }

  const totalPages = orders.data
    ? Math.max(1, Math.ceil(orders.data.total / orders.data.pageSize))
    : 1;

  return (
    <>
      <PageHeader
        title="Orders"
        subtitle={orders.data ? `${orders.data.total} orders` : "Loading…"}
        actions={
          <ButtonLink to="/orders/new">
            <Icon name="plus" size={16} /> Add order
          </ButtonLink>
        }
      />

      <div className={styles.toolbar}>
        <div className={styles.tabs}>
          {["", ...ORDER_STATUSES].map((value) => (
            <button
              key={value || "all"}
              className={status === value ? styles.tabActive : styles.tab}
              onClick={() => update({ status: value, page: "" })}
            >
              {value ? ORDER_STATUS_LABELS[value as keyof typeof ORDER_STATUS_LABELS] : "All"}
            </button>
          ))}
        </div>
        <input
          className={`${form.input} ${styles.search}`}
          placeholder="Search number, name, email, phone…"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            update({ page: "" });
          }}
        />
      </div>

      {orders.error && <p className={form.error}>Couldn't load orders.</p>}
      <OrdersTable orders={orders.data?.orders ?? []} />

      {totalPages > 1 && (
        <div className={styles.pager}>
          <Button
            variant="secondary"
            small
            disabled={page <= 1}
            onClick={() => update({ page: String(page - 1) })}
          >
            ← Prev
          </Button>
          <span>
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            small
            disabled={page >= totalPages}
            onClick={() => update({ page: String(page + 1) })}
          >
            Next →
          </Button>
        </div>
      )}
    </>
  );
}
