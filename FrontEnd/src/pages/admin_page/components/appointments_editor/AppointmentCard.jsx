import { toast } from "react-toastify";
import styles from "./AppointmentCard.module.css";
import {
  getLocalDateString,
  dateComparison,
} from "../../../../components/general/functions/generalFunctions.js";

export default function AppointmentCard({
  appointment,
  adminView = false,
  popOutView = false,
  isSelected = false,
  isDeleting = false,
  onClick,
  onDelete,
}) {



  const dateToday = getLocalDateString();

  const formattedPhone =
    appointment.phone?.replace(/^(\d{3})(\d{3})(\d{2,4})$/, "$1 $2 $3") ||
    "no phone";

  async function handleCopy(value, label) {
    if (!navigator.clipboard?.writeText) {
      toast.error("Clipboard access is unavailable");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch (error) {
      toast.error(error.message || `Failed to copy ${label.toLowerCase()}`);
    }
  }

  function renderField(value, label, className, copyValue = value) {
    if (!adminView) {
      return <p className={className}>{value}</p>;
    }

    return (
      <p
        className={[styles.appointment_copyable_field, className]
          .filter(Boolean)
          .join(" ")}
      >
        <span className={styles.appointment_copy_value}>{value}</span>
        {value && copyValue && (
          <button
            type="button"
            className={styles.appointment_copy_button}
            aria-label={`Copy appointment ${label.toLowerCase()}`}
            title={`Copy ${label.toLowerCase()}`}
            onClick={(event) => {
              event.stopPropagation();
              handleCopy(copyValue, label);
            }}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              width="15"
              height="15"
              fill="none"
            >
              <rect x="5" y="5" width="9" height="9" rx="1" />
              <path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" />
            </svg>
          </button>
        )}
      </p>
    );
  }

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
        {renderField(appointment.fullname, "Name")}
        {renderField(
          appointment.date?.slice(0, 10) || "no date",
          "Date",
          undefined,
          appointment.date?.slice(0, 10),
        )}
        {renderField(appointment.time, "Time")}
        {renderField(
          formattedPhone,
          "Phone number",
          styles.appointment_card_phone,
          appointment.phone,
        )}
        {renderField(
          appointment.email || "no email",
          "Email",
          undefined,
          appointment.email,
        )}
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
