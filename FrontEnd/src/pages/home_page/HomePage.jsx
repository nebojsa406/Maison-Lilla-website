import styles from "./HomePage.module.css";
import Hero from "./components/Hero.jsx";
import ContactDetails from "./components/ContactDetails.jsx";
import Gallery from "./components/Gallery.jsx";
import Services from "./components/Services.jsx";
import Location from "./components/Location.jsx";

export default function HomePage() {
  return (
    <div className={styles.homepage}>
      <Hero />
      <ContactDetails />
      <Gallery />
      <Services />
      <Location />
    </div>
  );
}
