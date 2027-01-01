import styles from "./Footer.module.css";
import { Link } from "react-router-dom";
import { useDataStore } from "../../store/useDataStore.js";
import useCurrentWorkWeek from "../../hooks/useCurrentWorkWeek.js";
import WorkingWeek from "./components/WorkingWeek.jsx";

export default function Footer() {
  const info = useDataStore((state) => state.info);
  const { workWeek, loading, error } = useCurrentWorkWeek();

  return (
    <footer className={styles.footer}>
      <div className={styles.footer_content}>
        <div className={styles.footer_logo_section}>
          <div className={styles.footer_logo_section_inner}>
            <div className={styles.footer_logo}>M/L beauty</div>
            <div className={styles.footer_logo_text}>
              <h2 className={styles.footer_title}>{info.contact.name}</h2>
              <p className={styles.footer_subtitle}>BARBERSHOP · EST. 2018</p>
            </div>
          </div>
          <p className={styles.footer_description}>
            A neighborhood barbershop for people. Our Email:{" "}
            {info.contact.email}
          </p>
        </div>

        <div className={styles.footer_section}>
          <h3 className={styles.footer_heading}>VISIT</h3>
          <p
            className={styles.footer_text}
          >{`${info.location.street} ${info.location.city}`}</p>
          <p className={styles.footer_text}>First floor, Midtown</p>
          <Link to="/location" className={styles.footer_link}>
            Get directions →
          </Link>
        </div>

        <div className={styles.footer_section}>
          <h3 className={styles.footer_heading}>WORKING</h3>
          <WorkingWeek
            workWeek={workWeek}
            loading={loading}
            error={error}
            contact={info.contact}
          />
        </div>

        <div className={styles.footer_section}>
          <h3 className={styles.footer_heading}>SHOP</h3>
          <Link to="/gallery" className={styles.footer_link}>
            Gallery →
          </Link>
          <Link to="/services" className={styles.footer_link}>
            Services →
          </Link>
          <Link to="/booking" className={styles.footer_link}>
            Book appointment →
          </Link>
        </div>
      </div>

      <div className={styles.footer_bottom}>
        <p className={styles.footer_copyright}>© 2026 Maison Lilla</p>
        <p className={styles.footer_tagline}>
          DESIGNED FOR THE COMFORTABLE SEATING, NOT THE QUEUE
        </p>
      </div>
    </footer>
  );
}
