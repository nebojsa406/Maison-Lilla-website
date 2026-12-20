import { useState } from "react";
import { getOpeningTimeSlots } from "../../../components/general/functions/generalFunctions.js";
import styles from "./BookingCalendar.module.css";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function BookingCalendar({
  workTime,
  selectedDate,
  minDate,
  onSelect,
}) {
  const [visibleMonth, setVisibleMonth] = useState(selectedDate.slice(0, 7));
  const [year, month] = visibleMonth.split("-").map(Number);
  const monthIndex = month - 1;
  const firstDayOffset = (new Date(year, monthIndex, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const days = Array.from({ length: firstDayOffset + daysInMonth }, (_, i) => {
    if (i < firstDayOffset) return null;

    const day = i - firstDayOffset + 1;
    const date = `${visibleMonth}-${String(day).padStart(2, "0")}`;
    return {
      day,
      date,
      hasOpeningHours: getOpeningTimeSlots(workTime, date).length > 0,
    };
  });

  function shiftMonth(amount) {
    const nextMonth = new Date(year, monthIndex + amount, 1);
    setVisibleMonth(
      `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}`,
    );
  }

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.month_button}
          aria-label="Previous month"
          disabled={visibleMonth <= minDate.slice(0, 7)}
          onClick={() => shiftMonth(-1)}
        >
          {"<"}
        </button>
        <h3>
          {new Date(year, monthIndex, 1).toLocaleDateString(undefined, {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <button
          type="button"
          className={styles.month_button}
          aria-label="Next month"
          onClick={() => shiftMonth(1)}
        >
          {">"}
        </button>
      </div>

      <div
        className={styles.grid}
        role="group"
        aria-label="Choose appointment date"
      >
        {weekdays.map((weekday) => (
          <span key={weekday} className={styles.weekday}>
            {weekday}
          </span>
        ))}
        {days.map((calendarDay, index) =>
          calendarDay ? (
            <button
              key={calendarDay.date}
              type="button"
              className={[
                styles.day,
                calendarDay.hasOpeningHours && styles.open_day,
                selectedDate === calendarDay.date && styles.selected_day,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-label={`${calendarDay.date}: ${
                calendarDay.hasOpeningHours
                  ? "opening hours available"
                  : "closed"
              }`}
              aria-pressed={selectedDate === calendarDay.date}
              disabled={calendarDay.date < minDate}
              onClick={() => onSelect(calendarDay.date)}
            >
              {calendarDay.day}
            </button>
          ) : (
            <span
              key={`empty-${index}`}
              className={styles.empty_day}
              aria-hidden="true"
            />
          ),
        )}
      </div>

      <p className={styles.legend}>
        <span aria-hidden="true" />
        Dates with opening hours
      </p>
    </div>
  );
}
