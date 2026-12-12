import styles from "./InfoEditor.module.css";

export default function InfoEditor() {
  return (
    <div className={styles.editor}>
      <h1>EDIT INFO</h1>

      <div className={styles.info_container}>
        <div className={styles.contact_info_container}>
          <div className={styles.personal_info}>
            <p>Name</p>
            <input
              className={styles.info_input}
              name="time"
              type="number"
              min="1"
              placeholder="Name"
            />
          </div>

          <div className={styles.social_media_info}>
            <p>TikTok</p>
            <input
              className={styles.info_input}
              name="time"
              type="number"
              min="1"
              placeholder="TikTok"
            />
          </div>
        </div>

        <div className={styles.location_worktime_info_container}>
          <div className={styles.location_info}>
            <p>Street</p>
            <input
              className={styles.info_input}
              name="time"
              type="number"
              min="1"
              placeholder="Street"
            />
          </div>

          <div className={styles.worktime_info}>
            <p>Mon</p>
            <input
              className={styles.info_input}
              name="time"
              type="number"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.info_input}
              name="time"
              type="number"
              min="1"
              placeholder="end"
            />
          </div>
        </div>
      </div>

      {/* <div className={styles.info_container}>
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
      </div> */}

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}
