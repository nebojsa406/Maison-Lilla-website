import styles from "./AdminPage.module.css";
import Appointment from "./components/Appointments/Appointment";

export default function AdminPage() {
  return (
    <div className={styles.adminPage}>
      <Appointment />
      <h1>Admin Page</h1>
      <p>
        Welcome to the admin panel. Here you can manage users, settings, and
        other administrative tasks.
      </p>
    </div>
  );
}
