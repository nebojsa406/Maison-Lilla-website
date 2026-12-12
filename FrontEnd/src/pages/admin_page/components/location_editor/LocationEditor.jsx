import { useState } from "react";
import styles from "./LocationEditor.module.css";
import Button1 from "../../../../components/general/buttons/Button1";
import { tempLocation } from "./TempLocations";

export default function LocationEditor() {
  const [selectedSection, setSelectedSection] = useState(null);

  return (
    <div className={styles.editor}>
      <h1>EDIT LOCATION</h1>

      <div className={styles.info_container}>
        <h2>Main Location Info</h2>
        <MainInfoEdit />

        <h2>Sections Info</h2>
        {!selectedSection ? (
          <div className={styles.section_selector}>
            {tempLocation.section.map((section) => (
              <button
                className={styles.section_btn}
                onClick={() =>
                  setSelectedSection((prev) =>
                    prev === section.title ? null : section,
                  )
                }
              >
                <img
                  className={styles.img}
                  src={section.mainImage.url}
                  alt="section img"
                />
                <h2>{section.title}</h2>
              </button>
            ))}
          </div>
        ) : (
          <SectionEdit
            section={selectedSection}
            setSelectedSection={setSelectedSection}
          />
        )}
      </div>

      {/*  */}

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}

function MainInfoEdit() {
  return (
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
      <div className={styles.main_btns_container}>
        <button className={styles.btn}>Save</button>
      </div>
    </div>
  );
}

function SectionEdit({ section, setSelectedSection }) {
  return (
    <div className={styles.section_info_container}>
      <div className={styles.main_img_info_container}>
        <div className={styles.main_img}>
          <img
            className={styles.img}
            src={section.mainImage.url}
            alt="main location img"
          />
        </div>

        <div className={styles.sub_imgs_container}>
          {section.images.map((img) => (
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
            value={section.title}
          />

          <div className={styles.spacer1}>
            <p>space</p>
          </div>

          <p>Sub Title</p>
          <input
            className={styles.short_info}
            name="time"
            type="text"
            min="1"
            value={section.subTitle}
          />
        </div>

        <div className={styles.long_info_container}>
          <p>Short Description</p>
          <textarea
            className={styles.long_info}
            name="shortDescription"
            rows={4}
            value={section.shortDescription}
          />

          <div className={styles.spacer1}>
            <p>space</p>
          </div>

          <p>Long Description</p>
          <textarea
            className={styles.long_info}
            name="shortDescription"
            rows={8}
            value={section.longDescription}
          />
        </div>
      </div>

      <div className={styles.section_btns_container}>
        <button className={styles.btn} onClick={() => setSelectedSection(null)}>
          Go Back
        </button>
        <button className={styles.btn}>Save</button>
      </div>
    </div>
  );
}
