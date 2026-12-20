export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTimeInMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

export function getOpeningTimeSlots(workTime, date) {
  if (!Array.isArray(workTime) || !date) return [];

  const schedules = workTime.filter((entry) => entry.date === date);
  const slots = new Set();
  for (const schedule of schedules) {
    if (
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(schedule.start) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(schedule.end)
    ) {
      continue;
    }

    const start = getTimeInMinutes(schedule.start);
    const end = getTimeInMinutes(schedule.end);
    if (end <= start) continue;

    for (let minutes = start; minutes <= end; minutes += 30) {
      const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
      const remainder = String(minutes % 60).padStart(2, "0");
      slots.add(`${hours}:${remainder}`);
    }
  }
  return [...slots].sort();
}

export function dateComparison(dateA, dateB) {
    //is date A bigger then date B
    if (dateA >= dateB) {
      return true;
    }
    return false;
  }