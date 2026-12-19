import AppointmentCard from "../../admin_page/components/appointments_editor/AppointmentCard.jsx";
import styles from "./ResultsTemplate.module.css";

export function ResultsTemplate({ appointments = [], onClose }) {
    return (
        <section
            className={styles.appointment_results_template}
            aria-label="Appointment search results"
        >
            <button
                type="button"
                className={styles.close_appointments_btn}
                onClick={onClose}
            >
                Close
            </button>
            <div
                className={styles.appointment_results_template_inner}
            >
                {appointments.map((item) => (
                    <AppointmentCard
                        appointment={item}
                        key={item._id}
                    />
                ))}
            </div>
        </section>
    );
}