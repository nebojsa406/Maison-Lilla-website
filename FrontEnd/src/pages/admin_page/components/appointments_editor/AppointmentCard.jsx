import styles from "./AppointmentCard.module.css";

export default function AppointmentCard({
  data,
  adminView = false,
  popOutView = false,
  isSelected = false,
  onClick,
}) {
  const formattedPhone =
    data.phone?.replace(/^(\d{3})(\d{3})(\d{2,4})$/, "$1 $2 $3") ||
    "no phone";

  return (
    <div
      onClick={onClick}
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
        <p>{data.service}</p>
        <p>{data.fullname}</p>
        <p>{data.date?.slice(0, 10) || "no date"}</p>
        <p>{data.time}</p>
        <p className={styles.appointment_card_phone}>{formattedPhone}</p>
        <p>{data.email ? data.email : "no email"}</p>
      </div>

      <div className={styles.appointment_results_card_details}>
        <p>DETAILS:</p>
        <p className={styles.appointment_card_details_content} tabIndex={0}>
          {data.details || (popOutView ? "No additional details" : "")}
        </p>
      </div>
    </div>
  );
}
