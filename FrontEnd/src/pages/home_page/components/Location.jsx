import styles from "./Location.module.css";
import { useOutletContext } from "react-router-dom";
import heroImage from "../../../assets/home_page/hero-img.png";

export default function Location() {
  const { locations = [] } = useOutletContext();
  const location = locations?.[0];
  const sections = location?.section || [];
  const locationAddress = location?.location;
  const imageOne = location?.mainImageUrl || sections[0]?.mainImageUrl || heroImage;
  const imageTwo = sections[1]?.mainImageUrl || heroImage;
  const mapLink = locationAddress?.mapLink;

  return (
    <section className={styles.location}>
      ODE SVE U KURAC
    </section>
  );
}
