import styles from "./stat-card.module.css";

interface StatCardProps {
  label: string;
  value: string;
  note?: string;
  accent?: string;
}

export function StatCard({ label, value, note, accent = "var(--yellow)" }: StatCardProps) {
  return (
    <div className={styles.card} style={{ borderTopColor: accent }}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
      {note && <span className={styles.note}>{note}</span>}
    </div>
  );
}
