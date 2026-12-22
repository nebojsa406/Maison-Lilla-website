import styles from "./ServiceCard.module.css";
import { Link } from "react-router-dom";

export default function ServiceCard({ service }) {
  return (
    <article className={styles.service_card}>
      {service?.mainImage?.url ? (
        <img
          className={styles.img}
          src={service.mainImage.url}
          alt={`${service.headline || "Service"} image`}
        />
      ) : (
        <div className={styles.image_placeholder} aria-hidden="true" />
      )}

      <div className={styles.info_div}>
        <p className={styles.eyebrow}>Service</p>
        {service?.headline && <h2>{service.headline}</h2>}
        {service?.shortDescription && (
          <p className={styles.short_description}>
            {service.shortDescription}
          </p>
        )}
        {(service?.price != null || service?.time != null) && (
          <div className={styles.service_meta}>
            {service?.price != null && <span>€{service.price}</span>}
            {service?.time != null && <span>{service.time} min</span>}
          </div>
        )}
        {service?.extra && (
          <p className={styles.extra_info}>{service.extra}</p>
        )}
      </div>
      <Link
        className={styles.booking_link}
        to="/booking"
        aria-label={`Book ${service?.headline || "this service"}`}
      />
    </article>
  );
}
