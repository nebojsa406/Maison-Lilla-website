import styles from "./OutsideComponent.module.css";

export default function OutsideComponent({ directionsUrl, sections = [] }) {
  const exterior = sections[1];
  const neighborhood = sections[2];
  const url = directionsUrl;

  if (!exterior && !neighborhood) return null;

  return (
    <div className={styles.outside}>
      {exterior && (
        <section className={styles.section}>
          <div className={styles.txt_container}>
            <h2>{exterior.title}</h2>
            {exterior.subTitle && <h3>{exterior.subTitle}</h3>}
            {exterior.longDescription && <p>{exterior.longDescription}</p>}
            {url && (
              <a
                className={styles.link}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Get directions
              </a>
            )}
          </div>
          {exterior.mainImageUrl && (
            <img
              className={styles.img}
              src={exterior.mainImageUrl}
              alt={`${exterior.title} exterior`}
              loading="lazy"
            />
          )}
        </section>
      )}

      {neighborhood && (
        <section className={`${styles.section} ${styles.neighborhood}`}>
          {neighborhood.mainImageUrl && (
            <img
              className={styles.img}
              src={neighborhood.mainImageUrl}
              alt={`${neighborhood.title} neighborhood`}
              loading="lazy"
            />
          )}
          <div className={styles.txt_container}>
            <h2>{neighborhood.title}</h2>
            {neighborhood.subTitle && <h3>{neighborhood.subTitle}</h3>}
            {neighborhood.longDescription && (
              <p>{neighborhood.longDescription}</p>
            )}
            {url && (
              <a
                className={styles.link}
                href={url}
                target="_blank"
                rel="noreferrer"
              >
                Get directions
              </a>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
