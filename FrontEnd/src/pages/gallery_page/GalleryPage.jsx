import GalleryComponent from "./components/GalleryComponent";
import styles from "./GalleryPage.module.css";
import { useOutletContext } from "react-router-dom";

export default function GalleryPage() {
  const { services: _servicesData = [] } = useOutletContext();

  return (
    <div className={styles.galleryPage}>
      {_servicesData[0].services.map((service, id) => (
        <GalleryComponent key={id} service={service} />
      ))}
    </div>
  );
}
