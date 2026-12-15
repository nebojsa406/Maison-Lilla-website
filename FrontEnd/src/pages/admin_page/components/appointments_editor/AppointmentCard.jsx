import styles from "./AppointmentCard.module.css";

export default function AppointmentCard({
  appointment,
  adminView = false,
  popOutView = false,
  isSelected = false,
  isDeleting = false,
  onClick,
  onDelete,
}) {
  function getLocalDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function dateComparison(dateA, dateB) {
    //is date A bigger then date B
    if (dateA >= dateB) {
      return true;
    }
    return false;
  }

  const dateToday = getLocalDateString();

  const formattedPhone =
    appointment.phone?.replace(/^(\d{3})(\d{3})(\d{2,4})$/, "$1 $2 $3") ||
    "no phone";

  return (
    <div
      onClick={onClick}
      onKeyDown={
        adminView && onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={adminView ? "button" : undefined}
      tabIndex={adminView ? 0 : undefined}
      aria-pressed={adminView ? isSelected : undefined}
      className={[
        styles.appointment_results_card,
        adminView && styles.appointment_admin_card,
        popOutView && styles.appointment_popout_card,
        isSelected && styles.admin_selected_card,
        (appointment.done === true ||
          !dateComparison(appointment.date, dateToday)) &&
          styles.appointment_done,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className={styles.appointment_results_card_info_div}>
        <p>{appointment.service}</p>
        <p>{appointment.fullname}</p>
        <p>{appointment.date?.slice(0, 10) || "no date"}</p>
        <p>{appointment.time}</p>
        <p className={styles.appointment_card_phone}>{formattedPhone}</p>
        <p>{appointment.email ? appointment.email : "no email"}</p>
      </div>

      <div className={styles.appointment_results_card_details}>
        <p>DETAILS:</p>
        <p className={styles.appointment_card_details_content} tabIndex={0}>
          {appointment.details || (popOutView ? "No additional details" : "")}
        </p>
      </div>
      {adminView ? (
        <button
          type="button"
          className={styles.btn}
          aria-label={`Delete appointment for ${appointment.fullname}`}
          disabled={isDeleting}
          onClick={(event) => {
            event.stopPropagation();
            onDelete?.();
          }}
          onKeyDown={(event) => event.stopPropagation()}
        >
          delete
        </button>
      ) : null}
    </div>
  );
}
