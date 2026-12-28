import styles from "./ServiceCard.module.css";
import { Link } from "react-router-dom";

export default function ServiceCard({ category }) {
  const imageUrl =
    category?.mainImageUrl || category?.mainImage?.url || "";
  const offerings = Array.isArray(category?.services)
    ? category.services
    : category?.headline
      ? [category]
      : [];

  return (
    <article className={styles.service_card}>
      {imageUrl ? (
        <img
          className={styles.img}
          src={imageUrl}
          alt={`${category?.title || "Service"} image`}
        />
      ) : (
        <div className={styles.image_placeholder} aria-hidden="true" />
      )}

      <div className={styles.info_div}>
        <p className={styles.eyebrow}>Service collection</p>
        <h2>{category?.title || "Services"}</h2>
        {category?.subTitle && <p className={styles.short_description}>{category.subTitle}</p>}
        {category?.shortDescription && <p className={styles.long_description}>{category.shortDescription}</p>}
        {category?.longDescription && <p className={styles.long_description}>{category.longDescription}</p>}
        {category?.extra && <p className={styles.extra_info}>{category.extra}</p>}
        <div className={styles.offerings}>
          {offerings.map((service) => (
            <div className={styles.offering} key={service._id || service.headline}>
              <strong>{service.headline}</strong>
              <span className={styles.service_meta}>
                €{service.price} · {service.time} min
              </span>
              {service.shortDescription && <span>{service.shortDescription}</span>}
            </div>
          ))}
        </div>
      </div>
      <Link
        className={styles.booking_link}
        to="/booking"
        aria-label={`Book a service from ${category?.title || "this collection"}`}
      />
    </article>
  );
}
