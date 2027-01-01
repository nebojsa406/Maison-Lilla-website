import styles from "./ServiceCard.module.css";
import { Link } from "react-router-dom";

export default function ServiceCard({ service }) {
  const imageUrl = service?.mainImage?.url || "";

  return (
    <article className={styles.service_card}>
      <div className={styles.service_image}>
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${service.headline || "Service"} image`}
          />
        ) : (
          <span>No image</span>
        )}
      </div>

      <div className={styles.service_content}>
        <div className={styles.service_heading}>
          <h2>{service.headline}</h2>
          <div className={styles.service_meta}>
            {service.price != null && (
              <span className={styles.service_price}>{service.price} €</span>
            )}
            {service.time != null && (
              <span className={styles.service_time}>{service.time} min</span>
            )}
          </div>
        </div>

        {service.shortDescription && (
          <p className={styles.service_description}>
            {service.shortDescription}
          </p>
        )}

        {service.galleryImages?.length > 0 && (
          <div
            className={styles.service_gallery}
            aria-label={`${service.headline} photos`}
          >
            {service.galleryImages.map((image, imageIndex) => (
              <img
                key={image.publicId || image.url || imageIndex}
                src={image.url}
                alt={`${service.headline} example ${imageIndex + 1}`}
                loading="lazy"
              />
            ))}
          </div>
        )}

        <Link
          className={styles.booking_link}
          to="/booking"
          aria-label={`Book ${service.headline}`}
        >
          Book this service
        </Link>
      </div>
    </article>
  );
}
