import { useState } from "react";
import styles from "./LocationEditor.module.css";
import Button1 from "../../../../components/general/buttons/Button1";
import { tempLocation } from "./TempLocations";

export default function LocationEditor() {
  return (
    <div className={styles.editor}>
      <h1>EDIT LOCATION</h1>

      <div className={styles.info_container}>
        <h2>Main Location Info</h2>

        <div className={styles.main_info_container}>
          <div className={styles.main_img_info_container}>
            <div className={styles.main_img}>
              <img
                className={styles.img}
                src={tempLocation.mainImage.url}
                alt="main location img"
              />
            </div>

            <div className={styles.sub_imgs_container}>
              {tempLocation.images.map((img) => (
                <div className={styles.sub_img}>
                  <img
                    className={styles.img}
                    src={img.url}
                    alt="sub img location"
                  />
                </div>
              ))}
              <div className={styles.sub_img_add}>+</div>
            </div>
          </div>

          <div className={styles.main_txt_info_container}>
            <div className={styles.short_info_container}>
              <p>Title</p>
              <input
                className={styles.short_info}
                name="time"
                type="text"
                min="1"
                value={tempLocation.title}
              />

              <p>Sub Title</p>
              <input
                className={styles.short_info}
                name="time"
                type="text"
                min="1"
                value={tempLocation.subTitle}
              />

              <div className={styles.spacer1}>
                <p>space</p>
              </div>

              <p>Street</p>
              <input
                className={styles.short_info}
                name="time"
                type="text"
                min="1"
                value={tempLocation.location.street}
              />

              <p>City</p>
              <input
                className={styles.short_info}
                name="time"
                type="text"
                min="1"
                value={tempLocation.location.city}
              />

              <p>Postal Num.</p>
              <input
                className={styles.short_info}
                name="time"
                type="text"
                min="1"
                value={tempLocation.location.postal}
              />
            </div>

            <div className={styles.long_info_container}>
              <p>Short Description</p>
              <textarea
                className={styles.long_info}
                name="shortDescription"
                rows={4}
                value={tempLocation.shortDescription}
              />

              <div className={styles.spacer1}>
                <p>space</p>
              </div>

              <p>Long Description</p>
              <textarea
                className={styles.long_info}
                name="shortDescription"
                rows={8}
                value={tempLocation.longDescription}
              />
            </div>
          </div>
        </div>

        <h2>Sections Info</h2>
        <div className={styles.section_info_container}>
          <div className={styles.section_selector}>
            {tempLocation.section.map((section) => (
              <button className={styles.section_btn}>
                <img
                  className={styles.img}
                  src={section.mainImage.url}
                  alt="section img"
                />
                <h2>{section.title}</h2>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/*  */}

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}
