import styles from "./AppointmentEditor.module.css";
import { useState, useEffect } from "react";
import AppointmentCard from "./AppointmentCard.jsx";

export default function AppointmentEditor() {
  const [startFromDate, setStartFromDate] = useState(false);
  const [appointmentsAdmin, setAppointmentsAdmin] = useState([
    {
      _id: "64f1a2b3c4d5e6f7a8b9c001",
      name: "Emma Johnson",
      email: "emma.johnson@example.com",
      phone: "+382 67 123 456",
      service: "Haircut",
      date: "2026-12-14",
      time: "09:00",
      notes: "First visit",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c002",
      name: "Marko Petrović",
      email: "marko.petrovic@example.com",
      phone: "+382 68 234 567",
      service: "Beard trim",
      date: "2026-12-14",
      time: "10:30",
      notes: "",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c003",
      name: "Ana Vuković",
      email: "ana.vukovic@example.com",
      phone: "+382 69 345 678",
      service: "Hair coloring",
      date: "2026-12-15",
      time: "11:00",
      notes: "Allergic to ammonia-based dyes",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c004",
      name: "Luka Đurović",
      email: "luka.djurovic@example.com",
      phone: "+382 67 456 789",
      service: "Haircut",
      date: "2026-12-16",
      time: "14:00",
      notes: "",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c005",
      name: "Sara Mitchell",
      email: "sara.mitchell@example.com",
      phone: "+382 68 567 890",
      service: "Styling",
      date: "2026-12-17",
      time: "16:30",
      notes: "Wedding event, bring reference photos",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c006",
      name: "Nikola Radović",
      email: "nikola.radovic@example.com",
      phone: "+382 69 678 901",
      service: "Haircut + beard",
      date: "2026-12-18",
      time: "09:30",
      notes: "",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c007",
      name: "Mia Kovačević",
      email: "mia.kovacevic@example.com",
      phone: "+382 67 789 012",
      service: "Treatment",
      date: "2026-12-19",
      time: "13:00",
      notes: "Prefers a quiet appointment",
    },
    {
      _id: "64f1a2b3c4d5e6f7a8b9c008",
      name: "David Anderson",
      email: "david.anderson@example.com",
      phone: "+382 68 890 123",
      service: "Haircut",
      date: "2026-12-20",
      time: "15:00",
      notes: "",
    },
  ]);

  const [apcDate, setApcDate] = useState("");
  const [adminSelectedCard, setAdminSelectedCard] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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
                  appointment={item}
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
