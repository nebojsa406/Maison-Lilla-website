import InsideComponent from "./components/InsideComponent";
import LocationHeroComponent from "./components/LocationHeroComponent";
import MapComponent from "./components/MapComponent";
import OutsideComponent from "./components/OutsideComponent";
import styles from "./LocationPage.module.css";
import { useOutletContext } from "react-router-dom";

export default function LocationPage() {
  const { locations } = useOutletContext();
  const location = locations?.[0];
  const insideSection = location?.section?.[0];
  const sections = location?.section;

  return (
    <div className={styles.locationPage}>
      {location && <LocationHeroComponent location={location} />}
      {insideSection && (
        <InsideComponent
          section={insideSection}
          mapLink={location.location?.mapLink}
        />
      )}
      {sections && (
        <OutsideComponent
          sections={sections}
          directionsUrl={location.location?.mapLink}
        />
      )}

      <MapComponent />
    </div>
  );
}
