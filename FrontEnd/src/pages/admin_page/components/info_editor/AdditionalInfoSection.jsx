import styles from "./InfoEditor.module.css";

export default function AdditionalInfoSection({ info, update }) {
  return (
    <section className={styles.showcase_container}>
      <label htmlFor="business-extra">Additional information</label>
      <textarea
        id="business-extra"
        className={styles.info_input}
        value={info.extra}
        onChange={update("root", "extra")}
        maxLength={1000}
        rows={4}
      />
    </section>
  );
}
