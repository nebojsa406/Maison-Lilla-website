import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import AppointmentCard from "./AppointmentCard.jsx";
import styles from "./AppointmentEditor.module.css";

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function AppointmentEditor() {
  const dateToday = getLocalDateString();
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);
  const appointments = useDataStore((state) => state.appointments);
  const appointmentsLoading = useDataStore(
    (state) => state.appointmentsLoading,
  );
  const appointmentsDeleting = useDataStore(
    (state) => state.appointmentsDeleting,
  );
  const fetchAppointments = useDataStore((state) => state.fetchAppointments);
  const deleteAppointment = useDataStore((state) => state.deleteAppointment);

  const [startFromDate, setStartFromDate] = useState(false);
  const [apcDate, setApcDate] = useState("");
  const [appliedSearch, setAppliedSearch] = useState(null);
  const [adminSelectedCard, setAdminSelectedCard] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    refreshSession().catch((error) => toast.error(error.message));
  }, [refreshSession]);

  useEffect(() => {
    if (authReady && authUser?.role === "admin") {
      fetchAppointments().catch((error) => toast.error(error.message));
    }
  }, [authReady, authUser, fetchAppointments]);

  const filteredAppointments = useMemo(() => {
    if (!appliedSearch) return appointments;
    return appointments.filter((appointment) => {
      const appointmentDate = appointment.date?.slice(0, 10);
      return appliedSearch.fromDate
        ? appointmentDate >= appliedSearch.date
        : appointmentDate === appliedSearch.date;
    });
  }, [appointments, appliedSearch]);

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

  async function handleSearch() {
    if (startFromDate && !apcDate) {
      toast.error("Choose a start date before searching.");
      return;
    }

    try {
      await fetchAppointments();
      setAppliedSearch(
        apcDate ? { date: apcDate, fromDate: startFromDate } : null,
      );
      setAdminSelectedCard("");
    } catch (error) {
      toast.error(error.message || "Failed to search appointments");
    }
  }

  function handleResetFilters() {
    setStartFromDate(false);
    setApcDate("");
    setAppliedSearch(null);
    setAdminSelectedCard("");
  }

  function handleDateShift(days) {
    const [year, month, day] = (apcDate || dateToday).split("-").map(Number);
    const shiftedDate = new Date(year, month - 1, day + days);
    const shiftedDateString = getLocalDateString(shiftedDate);

    setApcDate(shiftedDateString);
  }

  async function handleDelete(appointmentId = adminSelectedCard) {
    if (!appointmentId) {
      toast.error("Select an appointment to delete.");
      return;
    }

    try {
      await deleteAppointment(appointmentId);
      setAdminSelectedCard((selectedId) =>
        selectedId === appointmentId ? "" : selectedId,
      );
      toast.success("Appointment deleted");
    } catch (error) {
      toast.error(error.message || "Failed to delete appointment");
    }
  }

  if (!authReady) {
    return (
      <div className={styles.admin_panel}>
        <p>Checking administrator session...</p>
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.admin_panel}>
        <h2>Admin sign in</h2>
        <form className={styles.login_form} onSubmit={handleLogin}>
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
          <button
            type="submit"
            className={styles.btn}
            disabled={authLoading}
          >
            {authLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  const controlsDisabled = appointmentsLoading || appointmentsDeleting;

  return (
    <div className={styles.admin_panel} aria-label="Admin panel">
      <div className={styles.admin_panel_content}>
        <div className={styles.apc_controls_row}>
          <div className={styles.panel_heading}>
            <h2>manage appointments</h2>
          </div>
          <div className={styles.apc_buttons_div}>
            <button
              type="button"
              onClick={() => setStartFromDate((value) => !value)}
              className={`${styles.btn} ${styles.date_mode_btn}`}
              aria-pressed={startFromDate}
              disabled={controlsDisabled}
            >
              {startFromDate ? "From this date" : "Exact date"}
            </button>
            <button
              type="button"
              className={`${styles.btn} ${styles.date_shift}`}
              onClick={() => handleDateShift(-1)}
              aria-label="Previous date"
              disabled={controlsDisabled}
            >
              {"<"}
            </button>
            <input
              type="date"
              aria-label="Filter appointments by date"
              className={styles.date_input}
              value={apcDate}
              onChange={(event) => setApcDate(event.target.value)}
              disabled={controlsDisabled}
            />
            <button
              type="button"
              className={`${styles.btn} ${styles.date_shift}`}
              onClick={() => handleDateShift(1)}
              aria-label="Next date"
              disabled={controlsDisabled}
            >
              {">"}
            </button>
            <button
              type="button"
              onClick={handleSearch}
              className={styles.btn}
              disabled={controlsDisabled}
            >
              {appointmentsLoading ? "Searching..." : "Search"}
            </button>
          </div>
          <button
            type="button"
            className={`${styles.btn} ${styles.reset_btn}`}
            onClick={handleResetFilters}
            disabled={controlsDisabled}
          >
            Reset
          </button>
        </div>
        <div
          className={`${styles.apc_appointments} ${filteredAppointments.length > 6 ? styles.has_scroll : ""} ${filteredAppointments.length > 2 ? styles.has_mobile_scroll : ""}`}
        >
          {appointmentsLoading && appointments.length === 0 ? (
            <p className={styles.empty_state}>Loading appointments...</p>
          ) : filteredAppointments.length > 0 ? (
            filteredAppointments.map((item) => (
              <AppointmentCard
                appointment={item}
                adminView
                isSelected={adminSelectedCard === item._id}
                isDeleting={appointmentsDeleting}
                onClick={() => setAdminSelectedCard(item._id)}
                onDelete={() => handleDelete(item._id)}
                key={item._id}
              />
            ))
          ) : (
            <p className={styles.empty_state}>No appointments found.</p>
          )}
        </div>
      </div>
    </div>
  );
}
