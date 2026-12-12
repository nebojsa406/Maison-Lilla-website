import styles from "./InfoEditor.module.css";

export default function InfoEditor() {
  return (
    <div className={styles.editor}>
      <header className={styles.editor_header}>
        <p>ADMINISTRATION</p>
        <h1>Edit information</h1>
        <span>Manage your contact details, social links, and opening hours.</span>
      </header>

      <div className={styles.info_container}>
        <div className={styles.contact_info_container}>
          <div className={styles.personal_info}>
            <h2>Contact & location</h2>
            <p>Name</p>
            <input
              className={styles.info_input}
              name="Name"
              type="text"
              min="1"
              placeholder="Name"
            />

            <p>Phone</p>
            <input
              className={styles.info_input}
              name="Phone"
              type="text"
              min="1"
              placeholder="Phone"
            />

            <p>Email</p>
            <input
              className={styles.info_input}
              name="Email"
              type="text"
              min="1"
              placeholder="Email"
            />

            <div className={styles.spacer1}>
              <p>space</p>
              <p>space</p>
              <p>space</p>
            </div>

            <p>Street</p>
            <input
              className={styles.info_input}
              name="Street"
              type="text"
              min="1"
              placeholder="Street"
            />

            <p>City</p>
            <input
              className={styles.info_input}
              name="City"
              type="text"
              min="1"
              placeholder="City"
            />

            <p>Street</p>
            <input
              className={styles.info_input}
              name="Street"
              type="text"
              min="1"
              placeholder="Street"
            />
          </div>

          <div className={styles.social_media_info}>
            <h2>Social media</h2>
            <p>TikTok</p>
            <input
              className={styles.info_input}
              name="TikTok"
              type="text"
              min="1"
              placeholder="TikTok"
            />

            <p>YouTube</p>
            <input
              className={styles.info_input}
              name="YouTube"
              type="text"
              min="1"
              placeholder="YouTube"
            />

            <p>Instagram</p>
            <input
              className={styles.info_input}
              name="Instagram"
              type="text"
              min="1"
              placeholder="Instagram"
            />

            <p>Facebook</p>
            <input
              className={styles.info_input}
              name="Facebook"
              type="text"
              min="1"
              placeholder="Facebook"
            />

            <p>X</p>
            <input
              className={styles.info_input}
              name="X"
              type="text"
              min="1"
              placeholder="X"
            />

            <p>LinkedIn</p>
            <input
              className={styles.info_input}
              name="LinkedIn"
              type="text"
              min="1"
              placeholder="LinkedIn"
            />

            <p>Reddit</p>
            <input
              className={styles.info_input}
              name="Reddit"
              type="text"
              min="1"
              placeholder="Reddit"
            />

            <p>Snapchat</p>
            <input
              className={styles.info_input}
              name="Snapchat"
              type="text"
              min="1"
              placeholder="Snapchat"
            />

            <p>Pintrest</p>
            <input
              className={styles.info_input}
              name="Pintrest"
              type="text"
              min="1"
              placeholder="Pintrest"
            />
          </div>
        </div>

        <div className={styles.worktime_info}>
          <div className={styles.worktime_heading}>
            <h2>Opening hours</h2>
            <p>Add a start and end time for each day.</p>
          </div>
          <div className={styles.day_container}>
            <p>monday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.day_container}>
            <p>tuesday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.day_container}>
            <p>wednesday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.day_container}>
            <p>thursday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.day_container}>
            <p>friday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.spacer1}>
            <p>space</p>
          </div>

          <div className={styles.day_container}>
            <p>saturday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>

          <div className={styles.day_container}>
            <p>sunday:</p>
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="start"
            />
            <input
              className={styles.worktime_input}
              name="time"
              type="text"
              min="1"
              placeholder="end"
            />
          </div>
        </div>
      </div>

      <div className={styles.showcase_container}>
        <h2>Services showcase</h2>
      </div>
    </div>
  );
}
