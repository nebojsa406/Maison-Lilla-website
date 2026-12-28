import { useRef } from "react";
import styles from "./GalleryComponent.module.css";

export default function GalleryComponent({ service }) {
  const galleryRef = useRef(null);

  function scrollGallery(direction) {
    const gallery = galleryRef.current;
    if (!gallery) return;

    gallery.scrollBy({
      left: direction * gallery.clientWidth * 0.8,
      behavior: "smooth",
    });
  }

  return (
    <div className={styles.gallery_component}>
      <h1>{service.headline} </h1>
      <h3>{service.shortDescription}</h3>
      <div className={styles.gallery_wrapper}>
        <button
          className={`${styles.arrow} ${styles.previous}`}
          type="button"
          aria-label="Scroll gallery left"
          onClick={() => scrollGallery(-1)}
        >
          ←
        </button>
        <div className={styles.gallery} ref={galleryRef}>
          <div className={styles.top_container}></div>
          <div className={styles.bottom_container}></div>
          <div className={styles.top_container}></div>
          <div className={styles.bottom_container}></div>
          <div className={styles.top_container}></div>
          <div className={styles.bottom_container}></div>
        </div>
        <button
          className={`${styles.arrow} ${styles.next}`}
          type="button"
          aria-label="Scroll gallery right"
          onClick={() => scrollGallery(1)}
        >
          →
        </button>
      </div>
    </div>
  );
}
