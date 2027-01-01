const express = require("express");
const router = express.Router();
const Info = require("../models/info");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

const workTimeFields = ["date", "start", "end"];
const presetFields = [
  "name",
  "weekdayOpen",
  "weekdayClose",
  "weekendOpen",
  "weekendClose",
];
const timePattern = /^(?:[01]\d|2[0-3]):00$/;

function preventCaching(_req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
}

function daysInMonth(year, month) {
  if (month !== 2) return [4, 6, 9, 11].includes(month) ? 30 : 31;
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return isLeapYear ? 29 : 28;
}

function normalizeDate(date) {
  if (typeof date !== "string") return null;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    return null;
  }

  return `${yearText}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function timeInMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function validateWorkTime(workTime) {
  if (!Array.isArray(workTime)) return "workTime must be an array";

  for (const [index, entry] of workTime.entries()) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return `workTime[${index}] must be an object`;
    }

    const fields = Object.keys(entry);
    if (
      fields.length !== workTimeFields.length ||
      fields.some((field) => !workTimeFields.includes(field))
    ) {
      return `workTime[${index}] must contain date, start, and end`;
    }

    const { date, start, end } = entry;
    if (
      !normalizeDate(date) ||
      typeof start !== "string" ||
      !timePattern.test(start) ||
      typeof end !== "string" ||
      !timePattern.test(end)
    ) {
      return `workTime[${index}] has an invalid date or time; times must be whole-hour 24-hour times`;
    }
    if (timeInMinutes(end) <= timeInMinutes(start)) {
      return `workTime[${index}].end must be after start`;
    }
  }

  return null;
}

function validatePreset(preset) {
  if (!preset || typeof preset !== "object" || Array.isArray(preset)) {
    return "preset must be an object";
  }

  const fields = Object.keys(preset);
  if (
    fields.length !== presetFields.length ||
    fields.some((field) => !presetFields.includes(field))
  ) {
    return "preset must contain name, weekdayOpen, weekdayClose, weekendOpen, and weekendClose";
  }

  if (typeof preset.name !== "string" || preset.name.trim() === "") {
    return "preset.name must be a non-empty string";
  }

  for (const [openField, closeField, label] of [
    ["weekdayOpen", "weekdayClose", "weekday"],
    ["weekendOpen", "weekendClose", "weekend"],
  ]) {
    const open = preset[openField];
    const close = preset[closeField];
    if (
      typeof open !== "string" ||
      !timePattern.test(open) ||
      typeof close !== "string" ||
      !timePattern.test(close)
    ) {
      return `preset ${label} opening and closing times must be whole-hour 24-hour times`;
    }
    if (timeInMinutes(close) <= timeInMinutes(open)) {
      return `preset.${closeField} must be after ${openField}`;
    }
  }

  return null;
}

function validatePresets(presets, selectedPreset) {
  if (!Array.isArray(presets) || presets.length === 0) {
    return "presets must be a non-empty array";
  }

  const names = new Set();
  for (const [index, preset] of presets.entries()) {
    const presetError = validatePreset(preset);
    if (presetError) return `presets[${index}]: ${presetError}`;

    const normalizedName = preset.name.trim().toLocaleLowerCase();
    if (names.has(normalizedName)) {
      return "preset names must be unique";
    }
    names.add(normalizedName);
  }

  if (
    !selectedPreset ||
    !presets.some((preset) =>
      presetFields.every((field) =>
        field === "name"
          ? preset[field].trim() === selectedPreset[field].trim()
          : preset[field] === selectedPreset[field],
      ),
    )
  ) {
    return "preset must match one of presets";
  }

  return null;
}

function validateInfo(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "info data is required";
  }

  if (body.contact) {
    if (typeof body.contact !== "object") return "contact must be an object";
    for (const field of ["name", "phone", "email"]) {
      if (
        body.contact[field] !== undefined &&
        (typeof body.contact[field] !== "string" || body.contact[field].trim() === "")
      ) {
        return `contact.${field} must be a non-empty string`;
      }
    }
  }

  if (body.location) {
    if (typeof body.location !== "object") return "location must be an object";
    for (const field of ["street", "city", "postal"]) {
      if (
        body.location[field] !== undefined &&
        (typeof body.location[field] !== "string" || body.location[field].trim() === "")
      ) {
        return `location.${field} must be a non-empty string`;
      }
    }
  }

  if (body.workTime !== undefined) {
    const workTimeError = validateWorkTime(body.workTime);
    if (workTimeError) return workTimeError;
  }

  if (body.preset !== undefined) {
    const presetError = validatePreset(body.preset);
    if (presetError) return presetError;
  }

  if (body.presets !== undefined) {
    const presetsError = validatePresets(body.presets, body.preset);
    if (presetsError) return presetsError;
  }

  return null;
}

function cleanUpdates(body) {
  const updates = {};
  if (body.contact !== undefined) updates.contact = body.contact;
  if (body.location !== undefined) updates.location = body.location;
  if (body.workTime !== undefined) {
    updates.workTime = body.workTime.map((entry) => ({
      ...entry,
      date: normalizeDate(entry.date),
    }));
  }
  if (body.preset !== undefined) {
    updates.preset = {
      ...body.preset,
      name: body.preset.name.trim(),
    };
  }
  if (body.presets !== undefined) {
    updates.presets = body.presets.map((preset) => ({
      ...preset,
      name: preset.name.trim(),
    }));
  }
  if (body.extra !== undefined) updates.extra = body.extra;
  return updates;
}

function getLocalDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getCurrentWorkWeek(workTime, dateToday) {
  const [year, month, day] = dateToday.split("-").map(Number);
  const today = new Date(year, month - 1, day);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const weekdays = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  return weekdays.map((weekday, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const dateString = getLocalDateString(date);
    const schedule = Array.isArray(workTime)
      ? workTime.find((entry) => normalizeDate(entry?.date) === dateString)
      : null;

    return {
      day: weekday,
      start: schedule?.start && schedule?.end ? schedule.start : "",
      end: schedule?.start && schedule?.end ? schedule.end : "",
    };
  });
}

router.get("/", preventCaching, browseLimiter, async (req, res, next) => {
  try {
    res.json(await Info.find().sort({ _id: 1 }));
  } catch (error) {
    next(error);
  }
});

router.get(
  "/getCurrentWorkWeek",
  preventCaching,
  browseLimiter,
  async (req, res, next) => {
    try {
    const dateToday =
      req.query.date === undefined
        ? getLocalDateString(new Date())
        : normalizeDate(req.query.date);
      if (!dateToday) {
      return res
        .status(400)
        .json({ message: "date must be a valid YYYY-MM-DD date" });
      }

      const info = await Info.findOne();
      if (!info) return res.status(404).json({ message: "info not found" });
      res.json(getCurrentWorkWeek(info.workTime, dateToday));
    } catch (error) {
      next(error);
    }
  },
);

router.get("/current", preventCaching, browseLimiter, async (req, res, next) => {
  try {
    const info = await Info.findOne();
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.put("/current", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const requestData = req.body;
    const validationError = validateInfo(requestData);
    if (validationError) return res.status(400).json({ message: validationError });

    const existing = await Info.findOne();
    const updates = cleanUpdates(requestData);
    let info;
    if (!existing) {
      info = await Info.create(updates);
    } else {
      existing.set(updates);
      info = await existing.save();
    }
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.patch("/current", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const validationError = validateInfo(req.body);
    if (validationError) return res.status(400).json({ message: validationError });

    const info = await Info.findOneAndUpdate(
      {},
      { $set: cleanUpdates(req.body) },
      { new: true, runValidators: true },
    );
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", browseLimiter, async (req, res, next) => {
  try {
    const info = await Info.findById(req.params.id);
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.post("/", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const validationError = validateInfo(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const info = await Info.create(cleanUpdates(req.body));
    res.status(201).json(info);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const validationError = validateInfo(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const info = await Info.findByIdAndUpdate(req.params.id, cleanUpdates(req.body), {
      new: true,
      runValidators: true,
    });
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.patch("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const validationError = validateInfo(req.body);
    if (validationError) return res.status(400).json({ message: validationError });
    const info = await Info.findByIdAndUpdate(req.params.id, cleanUpdates(req.body), {
      new: true,
      runValidators: true,
    });
    if (!info) return res.status(404).json({ message: "info not found" });
    res.json(info);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const info = await Info.findByIdAndDelete(req.params.id);
    if (!info) return res.status(404).json({ message: "info not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;