import styles from "./AdminPage.module.css";

export default function AdminPage() {
  return (
    <div className={styles.adminPage}>
      <h1>Admin Page</h1>
      <p>
        Welcome to the admin panel. Here you can manage users, settings, and
        other administrative tasks.
      </p>
    </div>
  );
}
