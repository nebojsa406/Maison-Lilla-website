const express = require("express");
const router = express.Router();
const Info = require("../models/info");
const {
  imageUpload,
  saveWithImages,
} = require("../middleware/cloudinaryImages");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

const allowedDayFields = ["openTime", "closeTime", "isOpen"];
const dayNames = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function preventCaching(_req, res, next) {
  res.set("Cache-Control", "no-store");
  next();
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

  if (body.workTime) {
    if (typeof body.workTime !== "object") return "workTime must be an object";
    for (const day of dayNames) {
      if (body.workTime[day] === undefined) continue;
      if (typeof body.workTime[day] !== "object") {
        return `workTime.${day} must be an object`;
      }
      for (const field of allowedDayFields) {
        if (
          body.workTime[day][field] !== undefined &&
          typeof body.workTime[day][field] !==
            (field === "isOpen" ? "boolean" : "string")
        ) {
          return `workTime.${day}.${field} has an invalid type`;
        }
      }
    }
  }

  return null;
}

function cleanUpdates(body) {
  const updates = {};
  if (body.mainImage !== undefined) updates.mainImage = body.mainImage;
  if (body.contact !== undefined) updates.contact = body.contact;
  if (body.location !== undefined) updates.location = body.location;
  if (body.workTime !== undefined) updates.workTime = body.workTime;
  if (body.extra !== undefined) updates.extra = body.extra;
  return updates;
}

function readInfoRequest(req) {
  if (typeof req.body?.data !== "string") return req.body;

  let data;
  try {
    data = JSON.parse(req.body.data);
  } catch {
    const error = new Error("data must be valid JSON");
    error.status = 400;
    throw error;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    const error = new Error("data must be a JSON object");
    error.status = 400;
    throw error;
  }
  req.body = data;
  return data;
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

router.put("/current", crudLimiter, authenticateAccessToken, requireAdmin, imageUpload, async (req, res, next) => {
  try {
    const requestData = readInfoRequest(req);
    const validationError = validateInfo(requestData);
    if (validationError) return res.status(400).json({ message: validationError });

    const existing = await Info.findOne();
    const info = await saveWithImages(
      req,
      existing,
      (payload) => {
        const updates = cleanUpdates(payload);
        if (!existing) return Info.create(updates);
        existing.set(updates);
        return existing.save();
      },
      ["mainImage"],
    );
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