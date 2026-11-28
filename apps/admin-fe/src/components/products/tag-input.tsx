import { useState, type KeyboardEvent } from "react";
import form from "../ui/form.module.css";
import styles from "./tag-input.module.css";

interface TagInputProps {
  label: string;
  hint?: string;
  values: string[];
  onChange: (values: string[]) => void;
  suggestions?: string[];
}

/** Comma/enter separated chips, used for badges and tags. */
export function TagInput({ label, hint, values, onChange, suggestions = [] }: TagInputProps) {
  const [draft, setDraft] = useState("");

  function add(value: string) {
    const clean = value.trim();
    if (clean && !values.includes(clean)) onChange([...values, clean]);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(draft);
    } else if (event.key === "Backspace" && !draft && values.length > 0) {
      onChange(values.slice(0, -1));
    }
  }

  return (
    <div className={form.field}>
      <span>
        {label} {hint && <span className={form.hint}>{hint}</span>}
      </span>
      <div className={styles.box}>
        {values.map((value) => (
          <span key={value} className={styles.chip}>
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((item) => item !== value))}
              aria-label={`Remove ${value}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => add(draft)}
          placeholder="Type and press Enter"
        />
      </div>
      {suggestions.length > 0 && (
        <div className={styles.suggestions}>
          {suggestions
            .filter((item) => !values.includes(item))
            .map((item) => (
              <button key={item} type="button" onClick={() => add(item)}>
                + {item}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
