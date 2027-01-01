import heroImg from "../../../assets/home_page/hero-img.png";
import styles from "./Hero.module.css";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <div className={styles["hero-component-1"]}>
      <img className={styles["hero-img"]} src={heroImg} alt="Maison Lilla" />
      <div className={styles["hero-text"]}>
        <div className={styles["hero-text-1"]}>MIDTOWN · WALK-INS WELCOME AFTER 4PM</div>
        <div className={styles["hero-text-2"]}>Sit down. Look sharp.</div>
        <div className={styles["hero-text-3"]}>
          A chair, a straight razor, and no reason to rush. Cuts, beard work and
          hot towel shaves done properly, in a room that respects the craft.
        </div>

        <Link className={styles["hero-btn-1"]} to="/booking">
          Book your chair
        </Link>
        <Link className={styles["hero-btn-2"]} to="/services">
          View services
        </Link>
      </div>
    </div>
  );
}
