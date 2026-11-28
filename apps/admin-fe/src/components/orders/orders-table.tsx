import { useNavigate } from "react-router";
import { ORDER_SOURCE_LABELS, formatDateTime, formatPrice, type Order } from "@abnv/shared";
import { StatusPill } from "../ui/status-pill.tsx";
import table from "../ui/table.module.css";

export function OrdersTable({ orders, compact = false }: { orders: Order[]; compact?: boolean }) {
  const navigate = useNavigate();
  return (
    <div className={table.wrap}>
      <table className={table.table}>
        <thead>
          <tr>
            <th>Order</th>
            <th>Customer</th>
            {!compact && <th>Items</th>}
            <th>Status</th>
            {!compact && <th>Payment</th>}
            <th className={table.num}>Total</th>
          </tr>
        </thead>
        <tbody>
          {orders.length === 0 && (
            <tr>
              <td colSpan={6} className={table.empty}>
                No orders here yet.
              </td>
            </tr>
          )}
          {orders.map((order) => (
            <tr
              key={order.id}
              className={table.clickable}
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <td>
                <div className={table.strong}>{order.number}</div>
                <div className={table.muted}>
                  {formatDateTime(order.createdAt)}
                  {order.source !== "WEBSITE" && ` · ${ORDER_SOURCE_LABELS[order.source]}`}
                </div>
              </td>
              <td>
                <div>{order.customer.name}</div>
                <div className={table.muted}>
                  {order.address.city} · {order.customer.phone}
                </div>
              </td>
              {!compact && (
                <td className={table.muted}>
                  {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                </td>
              )}
              <td>
                <StatusPill status={order.status} />
              </td>
              {!compact && (
                <td className={table.muted}>
                  {order.paymentMethod} · {order.paymentStatus.toLowerCase()}
                </td>
              )}
              <td className={`${table.num} ${table.strong}`}>{formatPrice(order.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
