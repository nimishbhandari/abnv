import {
  SOCK_LENGTHS,
  SOCK_LENGTH_LABELS,
  SOCK_PATTERNS,
  type SockArt as SockArtSpec,
  type SockLength,
} from "@abnv/shared";
import { SockArt } from "@abnv/ui";
import form from "../ui/form.module.css";
import styles from "./sock-designer.module.css";

interface SockDesignerProps {
  art: SockArtSpec;
  length: SockLength;
  onArtChange: (art: SockArtSpec) => void;
  onLengthChange: (length: SockLength) => void;
}

const COLOR_FIELDS: { key: keyof Omit<SockArtSpec, "pattern">; label: string }[] = [
  { key: "base", label: "Base" },
  { key: "accent", label: "Pattern" },
  { key: "cuff", label: "Cuff" },
  { key: "heelToe", label: "Heel & toe" },
];

/** Live preview of the illustrated sock shown on the storefront until real photos are uploaded. */
export function SockDesigner({ art, length, onArtChange, onLengthChange }: SockDesignerProps) {
  return (
    <section className={form.card}>
      <h2>Look</h2>
      <p className={form.cardHint}>
        Until you add photos, the store draws this sock. Pick colours and a pattern.
      </p>
      <div className={styles.layout}>
        <div className={styles.preview}>
          <SockArt art={art} length={length} />
        </div>
        <div className={styles.controls}>
          <div className={styles.colors}>
            {COLOR_FIELDS.map((field) => (
              <label key={field.key} className={styles.color}>
                <input
                  type="color"
                  value={art[field.key]}
                  onChange={(event) => onArtChange({ ...art, [field.key]: event.target.value })}
                />
                <span>{field.label}</span>
              </label>
            ))}
          </div>
          <div className={styles.chips}>
            {SOCK_PATTERNS.map((pattern) => (
              <button
                key={pattern}
                type="button"
                className={art.pattern === pattern ? styles.chipOn : styles.chip}
                onClick={() => onArtChange({ ...art, pattern })}
              >
                {pattern.toLowerCase()}
              </button>
            ))}
          </div>
          <div className={styles.chips}>
            {SOCK_LENGTHS.map((item) => (
              <button
                key={item}
                type="button"
                className={length === item ? styles.chipOn : styles.chip}
                onClick={() => onLengthChange(item)}
              >
                {SOCK_LENGTH_LABELS[item]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
