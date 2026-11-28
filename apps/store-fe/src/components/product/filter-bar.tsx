import { GENDERS, GENDER_LABELS, SOCK_LENGTHS, SOCK_LENGTH_LABELS } from "@abnv/shared";
import type { ProductFilters, SortKey } from "../../hooks/use-product-filters.ts";
import { Icon } from "@abnv/ui";
import styles from "./filter-bar.module.css";

interface FilterBarProps {
  filters: ProductFilters;
  onChange: (key: keyof ProductFilters, value: string) => void;
  onClear: () => void;
  activeCount: number;
  resultCount: number;
  autoFocusSearch: boolean;
}

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const TAGS = [
  { value: "bestseller", label: "Bestsellers" },
  { value: "new", label: "New" },
  { value: "sale", label: "Sale" },
  { value: "festive", label: "Festive" },
  { value: "winter", label: "Winter" },
];

export function FilterBar({
  filters,
  onChange,
  onClear,
  activeCount,
  resultCount,
  autoFocusSearch,
}: FilterBarProps) {
  return (
    <div className={styles.bar}>
      <div className={styles.top}>
        <label className={styles.search}>
          <Icon name="search" size={20} />
          <input
            type="search"
            placeholder="Search mango, stripes, office…"
            value={filters.q}
            onChange={(event) => onChange("q", event.target.value)}
            autoFocus={autoFocusSearch}
            aria-label="Search socks"
          />
        </label>
        <select
          value={filters.sort}
          onChange={(event) => onChange("sort", event.target.value)}
          aria-label="Sort by"
          className={styles.select}
        >
          {SORTS.map((sort) => (
            <option key={sort.value} value={sort.value}>
              {sort.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.chips}>
        {TAGS.map((tag) => (
          <button
            key={tag.value}
            className={filters.tag === tag.value ? styles.chipOn : styles.chip}
            onClick={() => onChange("tag", filters.tag === tag.value ? "" : tag.value)}
          >
            {tag.label}
          </button>
        ))}
        <span className={styles.divider} />
        {SOCK_LENGTHS.map((length) => (
          <button
            key={length}
            className={filters.length === length ? styles.chipOn : styles.chip}
            onClick={() => onChange("length", filters.length === length ? "" : length)}
          >
            {SOCK_LENGTH_LABELS[length]}
          </button>
        ))}
        <span className={styles.divider} />
        {GENDERS.filter((gender) => gender !== "UNISEX").map((gender) => (
          <button
            key={gender}
            className={filters.gender === gender ? styles.chipOn : styles.chip}
            onClick={() => onChange("gender", filters.gender === gender ? "" : gender)}
          >
            {GENDER_LABELS[gender]}
          </button>
        ))}
      </div>

      <div className={styles.meta}>
        <span>
          {resultCount} {resultCount === 1 ? "style" : "styles"}
        </span>
        {activeCount > 0 && (
          <button className={styles.clear} onClick={onClear}>
            Clear filters ({activeCount})
          </button>
        )}
      </div>
    </div>
  );
}
