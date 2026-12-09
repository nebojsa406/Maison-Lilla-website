import styles from "./Button1.module.css";

export default function Button1({ name, setActive }) {
  return (
    <button
      className={styles.button}
      onClick={() => setActive((prev) => (prev === name ? null : name))}
    >
      {name}
    </button>
  );
}
