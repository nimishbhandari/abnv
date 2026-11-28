import { useState } from "react";
import { formatPrice } from "@abnv/shared";
import styles from "./revenue-chart.module.css";

interface Point {
  date: string;
  revenue: number;
  orders: number;
}

const dayLabel = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" });

/** 30-day revenue bars with a hover readout. Plain SVG, no chart library. */
export function RevenueChart({ data }: { data: Point[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((point) => point.revenue));
  const width = 600;
  const height = 180;
  const gap = 3;
  const barWidth = (width - gap * (data.length - 1)) / data.length;
  const active = hover !== null ? data[hover] : null;

  return (
    <div className={styles.chart}>
      <div className={styles.readout}>
        {active ? (
          <>
            <strong>{formatPrice(active.revenue)}</strong>
            <span>
              {dayLabel.format(new Date(active.date))} · {active.orders}{" "}
              {active.orders === 1 ? "order" : "orders"}
            </span>
          </>
        ) : (
          <span>Hover a bar to see the day</span>
        )}
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className={styles.svg}
        onMouseLeave={() => setHover(null)}
        role="img"
        aria-label="Revenue for the last 30 days"
      >
        {data.map((point, index) => {
          const barHeight = Math.max(2, (point.revenue / max) * (height - 4));
          return (
            <rect
              key={point.date}
              x={index * (barWidth + gap)}
              y={height - barHeight}
              width={barWidth}
              height={barHeight}
              rx={3}
              className={
                hover === index
                  ? styles.barActive
                  : point.revenue > 0
                    ? styles.bar
                    : styles.barEmpty
              }
              onMouseEnter={() => setHover(index)}
            />
          );
        })}
      </svg>
      <div className={styles.axis}>
        <span>{data[0] && dayLabel.format(new Date(data[0].date))}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
