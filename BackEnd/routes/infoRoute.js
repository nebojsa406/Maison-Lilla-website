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
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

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
      return `workTime[${index}] has an invalid date or time`;
    }
    if (timeInMinutes(end) <= timeInMinutes(start)) {
      return `workTime[${index}].end must be after start`;
    }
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
  if (body.extra !== undefined) updates.extra = body.extra;
  return updates;
}

router.get("/", preventCaching, browseLimiter, async (req, res, next) => {
  try {
    res.json(await Info.find().sort({ _id: 1 }));
  } catch (error) {
    next(error);
  }
});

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