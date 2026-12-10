import { useState } from "react";
import styles from "./LocationEditor.module.css";
import Button1 from "../../../../components/general/buttons/Button1";

export default function LocationEditor() {
  return (
    <div className={styles.editor}>
      <h1>EDIT LOCATION</h1>

      <div className={styles.info_container}>
        <h2>MAIN LOCATION INFO</h2>

        <div className={styles.main_info_container}>
          <div className={styles.main_img_info_container}>
            <div className={styles.main_img}></div>
            <div className={styles.imgs_container}></div>
          </div>

          <div className={styles.main_txt_info_container}>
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
      </div>

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}
