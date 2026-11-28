import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { ORDER_STATUS_LABELS, formatPrice, type OrderStatus } from "@abnv/shared";
import { Icon } from "@abnv/ui";
import { adminApi } from "../api/admin-api.ts";
import { RevenueChart } from "../components/dashboard/revenue-chart.tsx";
import { StatCard } from "../components/dashboard/stat-card.tsx";
import { OrdersTable } from "../components/orders/orders-table.tsx";
import { ButtonLink } from "../components/ui/button-link.tsx";
import { PageHeader } from "../components/ui/page-header.tsx";
import { useSession } from "../state/use-session.ts";
import form from "../components/ui/form.module.css";
import styles from "./dashboard-page.module.css";

export function DashboardPage() {
  const { user } = useSession();
  const stats = useQuery({
    queryKey: ["dashboard"],
    queryFn: adminApi.dashboard,
    refetchInterval: 60_000,
  });
  const recent = useQuery({
    queryKey: ["orders", "", "", 1],
    queryFn: () => adminApi.orders({ status: "", q: "", page: 1 }),
  });
  const data = stats.data;
  const totalOrders = data?.statusCounts.reduce((sum, item) => sum + item.count, 0) ?? 0;

  return (
    <>
      <PageHeader
        title={`Hi ${user?.name.split(" ")[0] || "there"} 👋`}
        subtitle="Here's how the store is doing."
        actions={
          <ButtonLink to="/orders/new">
            <Icon name="plus" size={16} /> Add order
          </ButtonLink>
        }
      />
      {stats.error && <p className={form.error}>Couldn't load stats. Is the API running?</p>}

      <div className={styles.stats}>
        <StatCard
          label="Revenue today"
          value={formatPrice(data?.revenueToday ?? 0)}
          note={`${data?.ordersToday ?? 0} orders today`}
        />
        <StatCard
          label="Last 30 days"
          value={formatPrice(data?.revenue30d ?? 0)}
          note={`${data?.orders30d ?? 0} orders`}
          accent="var(--mint)"
        />
        <StatCard
          label="To fulfil"
          value={String(data?.pendingOrders ?? 0)}
          note="Placed, confirmed or packed"
          accent="var(--tomato)"
        />
        <StatCard
          label="Avg. order value"
          value={formatPrice(data?.averageOrderValue ?? 0)}
          note="Last 30 days"
          accent="var(--blue)"
        />
      </div>

      <div className={styles.row}>
        <section className={`${form.card} ${styles.chart}`}>
          <h2>Revenue · last 30 days</h2>
          {data && <RevenueChart data={data.dailyRevenue} />}
        </section>
        <section className={form.card}>
          <h2>Orders by status</h2>
          <ul className={styles.statuses}>
            {data?.statusCounts
              .sort((a, b) => b.count - a.count)
              .map((item) => (
                <li key={item.status}>
                  <Link to={`/orders?status=${item.status}`}>
                    {ORDER_STATUS_LABELS[item.status as OrderStatus]}
                  </Link>
                  <span className={styles.bar}>
                    <span style={{ width: `${(item.count / Math.max(1, totalOrders)) * 100}%` }} />
                  </span>
                  <strong>{item.count}</strong>
                </li>
              ))}
          </ul>
        </section>
      </div>

      <div className={styles.row}>
        <section className={styles.recent}>
          <div className={styles.sectionHead}>
            <h2>Latest orders</h2>
            <Link to="/orders">View all →</Link>
          </div>
          <OrdersTable orders={recent.data?.orders.slice(0, 6) ?? []} compact />
        </section>
        <section className={form.card}>
          <h2>Low stock</h2>
          {data && data.lowStock.length === 0 && (
            <p className={styles.muted}>All variants have more than 10 in stock. 🎉</p>
          )}
          <ul className={styles.lowStock}>
            {data?.lowStock.map((item) => (
              <li key={`${item.productName}-${item.variantTitle}`}>
                <div>
                  <strong>{item.productName}</strong>
                  <small>{item.variantTitle}</small>
                </div>
                <span className={item.stock === 0 ? styles.out : styles.low}>
                  {item.stock === 0 ? "Sold out" : `${item.stock} left`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
