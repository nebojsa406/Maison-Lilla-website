import styles from "./Button1.module.css";

export default function Button1({ name, onSelect, active = false }) {
  return (
    <button
      className={`${styles.button} ${active ? styles.button_active : ""}`}
      aria-pressed={active}
      onClick={() => onSelect(name)}
    >
      {name}
    </button>
  );
}
