import styles from "../Footer.module.css";

function formatHours(schedule) {
  if (!schedule.start || !schedule.end) {
    return "Closed";
  }

  return `${schedule.start}-${schedule.end}`;
}

export default function WorkingWeek({
  workWeek,
  loading,
  error,
  contact = {},
}) {
  const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  return (
    <div className={styles.footer_text_container}>
      <div>
        {loading ? (
          <p className={styles.footer_text}>Loading working hours...</p>
        ) : error ? (
          <p className={styles.footer_text}>
            Unable to load working hours: {error}
          </p>
        ) : (
          weekdays.map((weekday, index) => (
            <p className={styles.footer_text} key={weekday}>
              {weekday}: {formatHours(workWeek[index])}
            </p>
          ))
        )}
      </div>
      <p className={styles.footer_text}>call us: {contact.phone}</p>
    </div>
  );
}
