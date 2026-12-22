import styles from "./Header.module.css";

import { Link, NavLink } from "react-router-dom";
import { useDataStore } from "../../store/useDataStore.js";
import logo from "../../assets/maison-lilla-logo.svg";

export function Header() {
  const authReady = useDataStore((state) => state.authReady);
  const authUser = useDataStore((state) => state.authUser);

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <Link className={styles.left} to="/" aria-label="Maison Lilla home">
          <img className={styles.logo} src={logo} alt="" />
        </Link>

        <nav className={styles.mid} aria-label="Main navigation">
          <NavLink className={styles.link} to="/location">
            Location
          </NavLink>
          <NavLink className={styles.link} to="/gallery">
            Gallery
          </NavLink>
          <NavLink className={styles.link} to="/services">
            Services
          </NavLink>

          {authReady && authUser && (
            <NavLink className={styles.link} to="/admin">
              Admin
            </NavLink>
          )}
        </nav>

        <div className={styles.right}>
          <Link className={styles.booking} to="/booking">
            Booking
          </Link>
        </div>
      </div>
    </header>
  );
}
