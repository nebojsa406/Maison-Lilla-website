import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../store/useDataStore.js";
import styles from "./AdminPage.module.css";

import Button1 from "../../components/general/buttons/Button1";

import InfoEditor from "./components/info_editor/InfoEditor";
import LocationEditor from "./components/location_editor/LocationEditor";
import ServicesEditor from "./components/services_editor/ServicesEditor";
import AppointmentEditor from "./components/appointments_editor/AppointmentEditor";

export default function AdminPage() {
  const [activeEdit, setActiveEdit] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);

  useEffect(() => {
    refreshSession().catch((error) => {
      toast.error(error.message || "Failed to restore administrator session");
    });
  }, [refreshSession]);

  async function handleLogin(event) {
    event.preventDefault();
    try {
      const user = await loginUser(email, password);
      if (user.role !== "admin") {
        await logoutUser();
        toast.error("Administrator access is required");
        return;
      }
      setPassword("");
    } catch (error) {
      toast.error(error.message || "Sign-in failed");
    }
  }

  if (!authReady) {
    return (
      <div className={styles.admin_page}>
        <p className={styles.status_message}>Checking administrator session...</p>
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.admin_page}>
        <section className={styles.login_panel}>
          <p>ADMINISTRATION</p>
          <h1>Admin sign in</h1>
          <span>Sign in with an administrator account to continue.</span>
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {authError && <p role="alert">{authError}</p>}
            <button type="submit" disabled={authLoading}>
              {authLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.admin_page}>
      <button
        type="button"
        className={styles.sign_out}
        onClick={() => logoutUser().catch((error) => toast.error(error.message))}
      >
        Sign out
      </button>
      <div className={styles.buttons_container}>
        <Button1 name="location" setActive={setActiveEdit} />
        <Button1 name="info" setActive={setActiveEdit} />
        <Button1 name="services" setActive={setActiveEdit} />
        <Button1 name="appointments" setActive={setActiveEdit} />
      </div>

      {activeEdit === "info" ? <InfoEditor /> : null}
      {activeEdit === "location" ? <LocationEditor /> : null}
      {activeEdit === "services" ? <ServicesEditor /> : null}
      {activeEdit === "appointments" ? <AppointmentEditor /> : null}
    </div>
  );
}
