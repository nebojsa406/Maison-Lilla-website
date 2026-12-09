import styles from "./DeleteService.module.css";

export default function DeleteService() {
  return (
    <div className={styles.editor}>
      <h1>DELETE SERVICE</h1>
      <div className={styles.info_container}>
        <div className={styles.short_info_container}>
          <p>tst1</p>

          <input
            className={styles.short_info}
            name="time"
            value={2}
            type="number"
            min="1"
            placeholder="Service Time"
          />
          <p>tst1</p>

          <input
            className={styles.short_info}
            name="time"
            value={2}
            type="number"
            min="1"
            placeholder="Service Time"
          />
        </div>

        <div className={styles.long_info_container}>
          <p>tst2</p>

          <textarea
            className={styles.long_info}
            name="shortDescription"
            rows={3}
            placeholder="Short Description"
          />
          <p>tst2</p>

          <textarea
            className={styles.long_info}
            name="shortDescription"
            rows={3}
            placeholder="Short Description"
          />
        </div>
      </div>
    </div>
  );
}
