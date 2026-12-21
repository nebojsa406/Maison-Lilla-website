import styles from "../Footer.module.css";
import { getLocalDateString } from "../../general/functions/generalFunctions.js";

function getWeekDates(dateToday) {
  const [year, month, day] = dateToday.split("-").map(Number);
  const today = new Date(year, month - 1, day);
  const daysSinceMonday = (today.getDay() + 6) % 7;
  const monday = new Date(year, month - 1, day - daysSinceMonday);
  const weekDates = [];

  for (let index = 0; index < 7; index++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    weekDates.push(getLocalDateString(date));
  }

  return weekDates;
}

function findScheduleForDate(workTime, date) {
  if (!Array.isArray(workTime)) {
    return null;
  }

  for (let index = 0; index < workTime.length; index++) {
    const schedule = workTime[index];
    if (schedule && schedule.date === date) {
      return schedule;
    }
  }

  return null;
}

function copyScheduleToWeek(currentWeek, weekDayIndex, workTime, date) {
  const schedule = findScheduleForDate(workTime, date);

  if (!schedule || !schedule.start || !schedule.end) {
    return;
  }

  currentWeek[weekDayIndex].start = schedule.start;
  currentWeek[weekDayIndex].end = schedule.end;
}

function formatHours(schedule) {
  if (!schedule.start || !schedule.end) {
    return "Closed";
  }

  return `${schedule.start}-${schedule.end}`;
}

export default function WorkingWeek({
  day,
  dateToday,
  workTime = [],
  contact = {},
}) {
  const currentWeek = [
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
    { start: "", end: "" },
  ];

  const weekDates = getWeekDates(dateToday);

  switch (day) {
    case "Sunday":
      for (let j = 0; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Monday":
      for (let j = 0; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Tuesday":
      for (let j = 1; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      for (let j = 0; j < 1; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Wednesday":
      for (let j = 2; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      for (let j = 0; j < 2; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Thursday":
      for (let j = 3; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      for (let j = 0; j < 3; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Friday":
      for (let j = 4; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      for (let j = 0; j < 4; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
    case "Saturday":
      for (let j = 5; j < currentWeek.length; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      for (let j = 0; j < 5; j++) {
        copyScheduleToWeek(currentWeek, j, workTime, weekDates[j]);
      }
      break;
  }
  return (
    <div className={styles.footer_text_container}>
      <div>
        <p className={styles.footer_text}>
          monday: {formatHours(currentWeek[0])}
        </p>
        <p className={styles.footer_text}>
          Tuesday: {formatHours(currentWeek[1])}
        </p>
        <p className={styles.footer_text}>
          Wednesday: {formatHours(currentWeek[2])}
        </p>
        <p className={styles.footer_text}>
          Thursday: {formatHours(currentWeek[3])}
        </p>
        <p className={styles.footer_text}>
          Friday: {formatHours(currentWeek[4])}
        </p>
        <p className={styles.footer_text}>
          Saturday: {formatHours(currentWeek[5])}
        </p>
        <p className={styles.footer_text}>
          Sunday: {formatHours(currentWeek[6])}
        </p>
      </div>
      <p className={styles.footer_text}>call us: {contact.phone}</p>
    </div>
  );
}
