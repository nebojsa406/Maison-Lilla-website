import styles from "./InfoEditor.module.css";

const dateFields = [
  { field: "date", label: "Date", type: "date" },
  { field: "start", label: "Opens", type: "time" },
  { field: "end", label: "Closes", type: "time" },
];

function createEmptyWorkTimeEntry() {
  return {
    date: "",
    start: "",
    end: "",
  };
}

export default function OpeningHoursSection({ info, setInfoField }) {
  const workTime = Array.isArray(info.workTime) ? info.workTime : [];

  function updateEntry(index, field, value) {
    const updatedWorkTime = workTime.map((entry, entryIndex) =>
      entryIndex === index ? { ...entry, [field]: value } : entry,
    );
    setInfoField("root", "workTime", updatedWorkTime);
  }

  function addEntry() {
    setInfoField("root", "workTime", [
      ...workTime,
      createEmptyWorkTimeEntry(),
    ]);
  }

  function removeEntry(index) {
    setInfoField(
      "root",
      "workTime",
      workTime.filter((_entry, entryIndex) => entryIndex !== index),
    );
  }

  return (
    <section className={styles.worktime_info}>
      <div className={styles.worktime_heading}>
        <h2>Opening hours</h2>
        <p>Add specific dates and set their opening and closing times.</p>
      </div>
      {workTime.length === 0 && (
        <p className={styles.empty_worktime}>
          No opening dates added yet.
        </p>
      )}
      {workTime.map((entry, index) => (
        <div className={styles.day_container} key={index}>
          {dateFields.map(({ field, label, type }) => {
            const inputId = `worktime-${index}-${field}`;
            return (
              <label className={styles.schedule_field} htmlFor={inputId} key={field}>
                {label}
                <input
                  className={styles.worktime_input}
                  id={inputId}
                  type={type}
                  value={entry[field]}
                  required
                  onChange={(event) =>
                    updateEntry(index, field, event.target.value)
                  }
                />
              </label>
            );
          })}
          <button
            type="button"
            className={styles.remove_schedule_button}
            onClick={() => removeEntry(index)}
            aria-label={`Remove opening hours for ${entry.date}`}
          >
            Remove date
          </button>
        </div>
      ))}
      <button
        type="button"
        className={styles.add_schedule_button}
        onClick={addEntry}
      >
        Add date
      </button>
    </section>
  );
}
