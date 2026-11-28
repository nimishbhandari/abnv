import { Link } from "react-router";
import styles from "./brand-logo.module.css";

/** Placeholder wordmark until the brand name is decided. */
export function BrandLogo({ inverted = false }: { inverted?: boolean }) {
  return (
    <Link to="/" className={inverted ? styles.inverted : styles.logo} aria-label="abnv home">
      <span className={styles.mark} aria-hidden="true">
        <svg viewBox="0 0 64 64">
          <path
            d="M22 6h18v28q0 4 4 5l6 1q8 2 7 10-1 8-9 8H26q-10 0-10-10z"
            fill="var(--tomato)"
            stroke="var(--ink)"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <rect x="22" y="6" width="18" height="8" fill="var(--ink)" />
        </svg>
      </span>
      abnv
    </Link>
  );
}
