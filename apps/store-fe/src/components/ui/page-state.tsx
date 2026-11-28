import type { ReactNode } from "react";
import { SockArt } from "@abnv/ui";
import styles from "./page-state.module.css";

interface PageStateProps {
  title: string;
  message?: string;
  action?: ReactNode;
  loading?: boolean;
}

const LONELY_SOCK = {
  base: "#ffd23f",
  accent: "#ff5a36",
  cuff: "#141414",
  heelToe: "#ff5a36",
  pattern: "DOTS",
} as const;

/** Friendly full-width loading / empty / error state with a lonely sock. */
export function PageState({ title, message, action, loading }: PageStateProps) {
  return (
    <div className={styles.state} aria-busy={loading}>
      <div className={loading ? styles.sockSpin : styles.sock}>
        <SockArt art={LONELY_SOCK} length="CREW" />
      </div>
      <h2>{title}</h2>
      {message && <p>{message}</p>}
      {action}
    </div>
  );
}
