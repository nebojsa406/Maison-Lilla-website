import styles from "./Header.module.css";

import { Link } from "react-router-dom";

export function Header() {
  return (
    <header className={styles.header}>
      <Link className={styles.left} to="/">
        HOME
      </Link>

      <div className={styles.mid}>
        <Link className={styles.link} to="/location">
          Location
        </Link>
        <Link className={styles.link} to="/gallery">
          Gallery
        </Link>
        <Link className={styles.link} to="/services">
          Services
        </Link>

        <Link className={styles.link} to="/admin">
          Admin
        </Link>
      </div>

      <div className={styles.right}>
        <Link className={styles.booking} to="/booking">
          Booking
        </Link>
      </div>
    </header>
  );
}
