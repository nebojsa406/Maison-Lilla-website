import styles from "./ServicePage.module.css";
import ServiceCard from "./components/ServiceCard.jsx";
import { useOutletContext } from "react-router-dom";

export default function ServicePage() {
  const { services: servicesData } = useOutletContext();

  return (
    <div className={styles.servicePage}>
      <h1>choose a service</h1>
      <div className={styles.gallery_container}>
        {servicesData.map((category) => (
          <ServiceCard key={category._id} category={category} />
        ))}
      </div>
    </div>
  );
}
