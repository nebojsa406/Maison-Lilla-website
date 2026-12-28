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
        <div className={styles.service_grid}>
          {servicesData.map((category) => (
            <ServiceCard key={category._id} category={category} />
          ))}
        </div>
      )}
    </main>
  );
}
