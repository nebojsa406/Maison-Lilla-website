import styles from "./ServicePage.module.css";
import ServiceCard from "./components/ServiceCard.jsx";
import { useOutletContext } from "react-router-dom";

export default function ServicePage() {
  const {
    services: servicesData = [],
    servicesLoading,
    servicesError,
  } = useOutletContext();

  return (
    <main className={styles.service_page}>
      <header className={styles.page_header}>
        <p className={styles.eyebrow}>MAISON LILLA</p>
        <h1>Services made for you</h1>
        <p>
          Explore our services, see the details, and choose the right time for
          your visit.
        </p>
      </header>

      {servicesLoading ? (
        <p className={styles.page_status} role="status">
          Loading services...
        </p>
      ) : servicesError ? (
        <p className={styles.page_status} role="alert">
          {servicesError}
        </p>
      ) : servicesData.length === 0 ? (
        <p className={styles.page_status}>
          Services are being updated. Please check back soon.
        </p>
      ) : (
        <div className={styles.category_list}>
          {servicesData.map((category) => {
            const offerings = Array.isArray(category.services)
              ? category.services
              : category.headline
                ? [category]
                : [];
            const imageUrl =
              category.mainImageUrl || category.mainImage?.url || "";

            return (
              <section className={styles.category_section} key={category._id}>
                <header
                  className={`${styles.category_header} ${
                    imageUrl ? styles.category_header_with_image : ""
                  }`}
                >
                  {imageUrl && (
                    <img
                      className={styles.category_image}
                      src={imageUrl}
                      alt={`${category.title || category.headline || "Service"} image`}
                    />
                  )}
                  <div className={styles.category_details}>
                    <p className={styles.category_eyebrow}>SERVICE LIST</p>
                    <h2>{category.title || category.headline || "Services"}</h2>
                    {category.subTitle && (
                      <p className={styles.category_subtitle}>
                        {category.subTitle}
                      </p>
                    )}
                    {category.shortDescription && (
                      <p>{category.shortDescription}</p>
                    )}
                    {category.longDescription && (
                      <p>{category.longDescription}</p>
                    )}
                    {category.extra && (
                      <p className={styles.category_extra}>{category.extra}</p>
                    )}
                  </div>
                </header>

                <div className={styles.service_grid}>
                  {offerings.map((service, index) => (
                    <ServiceCard
                      key={service._id || `${service.headline}-${index}`}
                      service={service}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
