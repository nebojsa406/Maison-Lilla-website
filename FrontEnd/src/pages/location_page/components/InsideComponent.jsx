import styles from "./InsideComponent.module.css";
import { Link } from "react-router-dom";

export default function InsideComponent({ section, mapLink }) {
  const mainImage = section.mainImageUrl;
  const secondaryImage = section.images?.[0]?.url;

  return (
    <section className={styles.inside}>
      <div className={styles.txt_container}>
        <p className={styles.eyebrow}>Welcome to</p>
        <h2 className={styles.title}>{section.title}</h2>
        {section.subTitle && <h3>{section.subTitle}</h3>}
        <div className={styles.description}>
          {section.shortDescription && <p>{section.shortDescription}</p>}
          {section.longDescription && <p>{section.longDescription}</p>}
        </div>
        <div className={styles.btns_container}>
          <Link className={styles.button} to="/booking">
            Book an appointment
          </Link>
          <Link className={styles.buttonSecondary} to="/services">
            Explore services
          </Link>
          {mapLink ? (
            <a
              className={styles.buttonSecondary}
              href={mapLink}
              target="_blank"
              rel="noreferrer"
            >
              Find us
            </a>
          ) : (
            <button className={styles.buttonSecondary} type="button">
              Find us
            </button>
          )}
        </div>
      </div>

      <div className={styles.imgs_container}>
        {mainImage && (
          <img
            className={styles.main_img}
            src={mainImage}
            alt={`${section.title} interior`}
            loading="lazy"
          />
        )}
        {secondaryImage && (
          <img
            className={styles.sub_img}
            src={secondaryImage}
            alt={`${section.title} at the salon`}
            loading="lazy"
          />
        )}
      </div>
    </section>
  );
}
