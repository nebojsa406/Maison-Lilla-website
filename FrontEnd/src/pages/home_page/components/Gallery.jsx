import styles from "./Gallery.module.css";
import { useOutletContext } from "react-router-dom";
import fallbackImg from "../../../assets/cardImgTest.webp";

export default function Gallery() {
  const { services = [], locations = [] } = useOutletContext();
  const locationImages =
    locations?.[0]?.section?.map((section) => section.mainImageUrl).filter(Boolean) ||
    [];
  const serviceImages = services
    .map((service) => service.mainImage?.url)
    .filter(Boolean);
  const images = [...locationImages, ...serviceImages].slice(0, 5);

  while (images.length < 5) {
    images.push(fallbackImg);
  }

  return (
    <section className={styles["gallery-container"]}>
      <h1>A Cut Above the Ordinary</h1>
      <h2>PRECISION · CRAFTSMANSHIP · CHARACTER</h2>

      <div className={styles["imgs-container"]}>
        <div className={styles["small-img"]}>
          <img className={styles["side-img"]} src={images[0]} alt="Gallery image" />
        </div>
        <div className={styles["mid-img"]}>
          <img className={styles["side-img"]} src={images[1]} alt="Gallery image" />
        </div>
        <div className={styles["big-img"]}>
          <img className={styles["maine-img"]} src={images[2]} alt="Featured gallery image" />
        </div>
        <div className={styles["mid-img"]}>
          <img className={styles["side-img"]} src={images[3]} alt="Gallery image" />
        </div>
        <div className={styles["small-img"]}>
          <img className={styles["side-img"]} src={images[4]} alt="Gallery image" />
        </div>
      </div>

    </section>
  );
}
