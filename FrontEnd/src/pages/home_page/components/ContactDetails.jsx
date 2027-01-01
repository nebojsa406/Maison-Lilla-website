import styles from "./ContactDetails.module.css";
import { useDataStore } from "../../../store/useDataStore.js";
import useCurrentWorkWeek from "../../../hooks/useCurrentWorkWeek.js";
import { Link } from "react-router-dom";

export default function ContactDetails() {
  const info = useDataStore((state) => state.info);

  const { workWeek, loading, error } = useCurrentWorkWeek();
  const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  return (
    <section className={styles.contact_details}>
      <Link to={"/location"} className={styles.side_card}>
        <h2>Location</h2>
        <p>{info.contact.name}</p>
        <p>{info.location.street}</p>
        <p>{`${info.location.city}, ${info.location.postal}`}</p>
      </Link>
      <Link to={"/services"} className={styles.middle_card}>
        <h2>Working hours</h2>
        {loading ? (
          <p>Loading working hours...</p>
        ) : error ? (
          <p>Unable to load working hours: {error}</p>
        ) : (
          weekdays.map((weekday, index) => {
            const schedule = workWeek[index];
            const hours =
              schedule.start && schedule.end
                ? `${schedule.start}-${schedule.end}`
                : "Closed";
            return (
              <p key={weekday}>
                {weekday}: {hours}
              </p>
            );
          })
        )}
      </Link>
      <div className={styles.side_card}>
        <h2>Contact us</h2>
        <p>{info.contact.phone}</p>
        <p>{info.contact.email}</p>
        <p>send us a msg</p>
      </div>
    </section>
  );
}
