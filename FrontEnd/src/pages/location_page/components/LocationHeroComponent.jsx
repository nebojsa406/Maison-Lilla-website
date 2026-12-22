import styles from "./LocationHeroComponent.module.css";
import { Link } from "react-router-dom";

export default function LocationHeroComponent({ location }) {
  const imageUrl = location.mainImageUrl;
  const directionsUrl = location.location?.mapLink;

  return (
    <section className={styles.hero_component}>
      {imageUrl && <img className={styles.hero_img} src={imageUrl} alt="" />}
      <div className={styles.txt_container}>
        <p className={styles.eyebrow}>Visit us</p>
        <h1>{location.title}</h1>
        {location.subTitle && <h2>{location.subTitle}</h2>}
        {location.shortDescription && <p>{location.shortDescription}</p>}
        <div className={styles.buttons_container}>
          <Link className={styles.button} to="/booking">
            Book an appointment
          </Link>
          {directionsUrl && (
            <a
              className={styles.buttonSecondary}
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
            >
              Get directions
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
