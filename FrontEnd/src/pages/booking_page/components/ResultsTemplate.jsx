import AppointmentCard from "../../admin_page/components/appointments_editor/AppointmentCard.jsx";
import styles from "./ResultsTemplate.module.css";

export function ResultsTemplate({ appointments = [], onClose }) {
    return (
        <div className={styles.appointment_results_template}>
            <button
                type="button"
                className={styles.close_appointments_btn}
                onClick={onClose}
            >
                Close
            </button>
            <div
                className={[
                    styles.appointment_results_template_inner,
                    appointments.length > 3 && styles.has_scroll,
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {appointments.map((item) => (
                    <AppointmentCard
                        appointment={item}
                        key={item._id}
                    />
                ))}
            </div>
        </div>
    );
}