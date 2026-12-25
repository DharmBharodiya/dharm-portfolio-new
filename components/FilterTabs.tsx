import styles from "./FilterTabs.module.css";

type Option<Key extends string> = {
  key: Key;
  label: string;
  /** Colour of the small square before the label */
  dot?: string;
  count?: number;
};

type Props<Key extends string> = {
  label: string;
  options: Option<Key>[];
  value: Key;
  onChange: (key: Key) => void;
};

export default function FilterTabs<Key extends string>({
  label,
  options,
  value,
  onChange,
}: Props<Key>) {
  return (
    <div role="group" aria-label={label} className={styles.tabs}>
      {options.map((option, i) => (
        <button
          key={option.key}
          type="button"
          data-snow={i % 2 === 0 || undefined}
          className={styles.tab}
          aria-pressed={option.key === value}
          onClick={() => onChange(option.key)}
        >
          {option.dot && (
            <span className={styles.dot} style={{ background: option.dot }} />
          )}
          {option.label}
          {option.count !== undefined && (
            <span className={styles.count}>
              {String(option.count).padStart(2, "0")}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
