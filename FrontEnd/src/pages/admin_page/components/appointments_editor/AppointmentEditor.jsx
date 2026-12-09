import styles from "./AppointmentEditor.module.css";
import { useState, useEffect } from "react";
import AppointmentCard from "./AppointmentCard.jsx";

export default function AppointmentEditor() {
  const [startFromDate, setStartFromDate] = useState(false);
  const [appointmentsAdmin, setAppointmentsAdmin] = useState([]);
  const [apcDate, setApcDate] = useState("");
  const [adminSelectedCard, setAdminSelectedCard] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const mockData = [
    {}
  ]

  // async function handleAdminSearch() {
  //   if (startFromDate && !apcDate) {
  //     toast("Choose a date to search appointments from", {
  //       className: "errorToast",
  //       progressClassName: "errorProgress",
  //     });
  //     return;
  //   }

  //   setIsSearching(true);
  //   try {
  //     const data = apcDate
  //       ? await getByDate(apcDate, startFromDate)
  //       : await getAll();
  //     const appointments = Array.isArray(data) ? data : data?.appointments;

  //     if (!Array.isArray(appointments)) {
  //       throw new Error("Unexpected appointment search response");
  //     }

  //     setAppointmentsAdmin(appointments);
  //     setAdminSelectedCard("");
  //   } catch (error) {
  //     toast(
  //       error instanceof Error
  //         ? error.message
  //         : "Failed to search appointments",
  //       { className: "errorToast", progressClassName: "errorProgress" },
  //     );
  //   } finally {
  //     setIsSearching(false);
  //   }
  // }

  //------------------------------------------------------------------------\\

  // async function handleDelete() {
  //   if (!adminSelectedCard)
  //     return toast("no appointment card selected!", {
  //       className: "errorToast",
  //       progressClassName: "errorProgress",
  //     });

  //   setIsDeleting(true);
  //   try {
  //     await deleteOne(adminSelectedCard);
  //     setAppointmentsAdmin((appointments) =>
  //       appointments.filter((item) => item._id !== adminSelectedCard),
  //     );
  //     setAdminSelectedCard("");
  //   } catch (error) {
  //     toast(
  //       error instanceof Error ? error.message : "Failed to delete appointment",
  //       { className: "errorToast", progressClassName: "errorProgress" },
  //     );
  //   } finally {
  //     setIsDeleting(false);
  //   }
  // }

  return (
    <div className={styles.admin_panel} aria-label="Admin panel">
      <h2>manage appointments</h2>
      <div className={styles.admin_panel_content}>
        <div className={styles.apc_buttons_div}>
          <button
            //onClick={handleAdminSearch}
            className={styles.btn}
            disabled={isSearching || isDeleting}
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
          <button
            onClick={() => setStartFromDate(!startFromDate)}
            className={styles.btn}
            aria-pressed={startFromDate}
            disabled={isSearching || isDeleting}
          >
            from date
          </button>
          <input
            type="date"
            className={styles.date_input}
            value={apcDate}
            onChange={(event) => setApcDate(event.target.value)}
            disabled={isSearching || isDeleting}
          />
          <button
            //onClick={handleDelete}
            className={styles.btn}
            disabled={isSearching || isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
        <div
          className={`${styles.apc_appointments} ${appointmentsAdmin.length > 6 ? styles.has_scroll : ""} ${appointmentsAdmin.length > 2 ? styles.has_mobile_scroll : ""}`}
        >
          {appointmentsAdmin.length !== 0 ? (
            appointmentsAdmin.map((item) => {
              return (
                <AppointmentCard
                  data={item}
                  adminView
                  isSelected={adminSelectedCard === item._id}
                  onClick={() => setAdminSelectedCard(item._id)}
                  key={item._id}
                />
              );
            })
          ) : (
            <>no appointments found</>
          )}
        </div>
      </div>
    </div>
  );
}
