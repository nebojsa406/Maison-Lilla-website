const mongoose = require("mongoose");

function daysInMonth(year, month) {
  if (month !== 2) return [4, 6, 9, 11].includes(month) ? 30 : 31;
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return isLeapYear ? 29 : 28;
}

function isValidCalendarDate(date) {
  if (typeof date !== "string") return false;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return (
    year >= 1 &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(year, month)
  );
}

const worktimeExample2 = [
  {
    date: "2027-1-1",

    start: "10:00",
    end: "22:00",
  },

  {
    date: "2027-1-2",

    start: "10:00",
    end: "22:00",
  },

  {
    date: "2027-1-3",

    start: "10:00",
    end: "22:00",
  },
];

const workTimeEntrySchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
      match: /^\d{4}-(?:0?[1-9]|1[0-2])-(?:0?[1-9]|[12]\d|3[01])$/,
      validate: {
        validator: isValidCalendarDate,
        message: "date must be a valid calendar date",
      },
    },
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  { _id: false, strict: "throw" },
);

const presetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    weekdayOpen: { type: String, required: true },
    weekdayClose: { type: String, required: true },
    weekendOpen: { type: String, required: true },
    weekendClose: { type: String, required: true },
  },
  { _id: false, strict: "throw" },
);

const infoSchema = new mongoose.Schema(
  {
    contact: {
      name: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      tiktok: { type: String, default: "" },
      youtube: { type: String, default: "" },
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      x: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      reddit: { type: String, default: "" },
      snapchat: { type: String, default: "" },
      pintrest: { type: String, default: "" },
    },
    location: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      postal: { type: String, required: true },
    },
    workTime: { type: [workTimeEntrySchema], default: () => worktimeExample2 },
    presets: { type: [presetSchema], default: () => [] },
    preset: {
      type: presetSchema,
      default: () => ({
        name: "Standard",
        weekdayOpen: "10:00",
        weekdayClose: "22:00",
        weekendOpen: "10:00",
        weekendClose: "22:00",
      }),
    },
    extra: { type: String, default: "" },
  },
  { versionKey: false },
);

module.exports = mongoose.model("info", infoSchema, "info");
