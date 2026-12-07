import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <div className={styles.homePage}>
      <h1>Booking Page</h1>
      <p>
        Welcome to the booking page. Here you can manage your bookings and
        reservations.
      </p>
    </div>
  );
}
