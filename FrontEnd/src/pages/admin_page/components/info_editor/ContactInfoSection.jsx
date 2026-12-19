import styles from "./InfoEditor.module.css";

export default function ContactInfoSection({ info, update }) {
  return (
    <section className={styles.personal_info}>
      <h2>Contact &amp; location</h2>
      <label>
        Name
        <input
          className={styles.info_input}
          name="name"
          type="text"
          value={info.contact.name}
          onChange={update("contact", "name")}
          required
        />
      </label>
      <label>
        Phone
        <input
          className={styles.info_input}
          name="phone"
          type="tel"
          value={info.contact.phone}
          onChange={update("contact", "phone")}
          required
        />
      </label>
      <label>
        Email
        <input
          className={styles.info_input}
          name="email"
          type="email"
          value={info.contact.email}
          onChange={update("contact", "email")}
          required
        />
      </label>
      <label>
        Street
        <input
          className={styles.info_input}
          name="street"
          type="text"
          value={info.location.street}
          onChange={update("location", "street")}
          required
        />
      </label>
      <label>
        City
        <input
          className={styles.info_input}
          name="city"
          type="text"
          value={info.location.city}
          onChange={update("location", "city")}
          required
        />
      </label>
      <label>
        Postal code
        <input
          className={styles.info_input}
          name="postal"
          type="text"
          value={info.location.postal}
          onChange={update("location", "postal")}
          required
        />
      </label>
    </section>
  );
}
