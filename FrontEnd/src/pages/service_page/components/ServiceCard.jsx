import styles from "./ServiceCard.module.css";
import { Link } from "react-router-dom";

export default function ServiceCard({ category }) {
  const offerings = Array.isArray(category?.services)
    ? category.services
    : category?.headline
      ? [category]
      : [];
  const imageUrl =
    category?.mainImageUrl || category?.mainImage?.url || "";

  return (
    <article className={styles.category_card}>
      {imageUrl ? (
        <div className={styles.category_image}>
          <img
            src={imageUrl}
            alt={`${category?.title || category?.headline || "Service"} image`}
          />
        </div>
      ) : (
        <div className={styles.category_image_placeholder} aria-hidden="true">
          Maison Lilla
        </div>
      )}

      <div className={styles.category_content}>
        <p className={styles.eyebrow}>SERVICE LIST</p>
        <h2>{category?.title || category?.headline || "Services"}</h2>
        {category?.subTitle && (
          <p className={styles.subtitle}>{category.subTitle}</p>
        )}
        {category?.shortDescription && (
          <p className={styles.category_description}>
            {category.shortDescription}
          </p>
        )}
        {category?.longDescription && (
          <p className={styles.category_description}>
            {category.longDescription}
          </p>
        )}

        <div className={styles.offerings}>
          {offerings.map((service, index) => (
            <section
              className={styles.offering}
              key={service._id || `${service.headline}-${index}`}
            >
              <div className={styles.offering_heading}>
                {service.mainImage?.url && (
                  <img
                    className={styles.offering_image}
                    src={service.mainImage.url}
                    alt=""
                  />
                )}
                <div className={styles.offering_title}>
                  <h3>{service.headline}</h3>
                  <div className={styles.service_meta}>
                    {service.price != null && <span>€{service.price}</span>}
                    {service.time != null && <span>{service.time} min</span>}
                  </div>
                </div>
              </div>
              {service.shortDescription && (
                <p className={styles.offering_description}>
                  {service.shortDescription}
                </p>
              )}
              {service.longDescription && (
                <p className={styles.offering_description}>
                  {service.longDescription}
                </p>
              )}

              {service.galleryImages?.length > 0 && (
                <div
                  className={styles.offering_gallery}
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
            </section>
          ))}
        </div>
        {category?.extra && (
          <p className={styles.extra_info}>{category.extra}</p>
        )}
      </div>
    </article>
  );
}
