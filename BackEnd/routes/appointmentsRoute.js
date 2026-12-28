const express = require("express");
const router = express.Router();
const Appointment = require("../models/appointment");
const Service = require("../models/services");
const mongoose = require("mongoose");
const {
  browseLimiter,
  crudLimiter,
  authenticateAccessToken,
  requireAdmin,
} = require("../middleware/auth");

function dateRange(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const start = new Date(`${date}T00:00:00.000Z`);
  if (Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== date) {
    return null;
  }
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);
  return { start, end };
}

function validateAppointment(body) {
  const fields = ["fullname", "phone", "service", "date", "time"];
  const missing = fields.filter(
    (field) => typeof body[field] !== "string" || body[field].trim() === "",
  );
  if (missing.length) {
    return `missing required fields: ${missing.join(", ")}`;
  }
  if (!dateRange(body.date.trim())) {
    return "date must use YYYY-MM-DD format";
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(body.time.trim())) {
    return "time must use HH:mm format";
  }
  if (body.email !== undefined && body.email !== null && typeof body.email !== "string") {
    return "email must be a string";
  }
  return null;
}

async function getAppointmentsByPhone(req, res, next) {
  try {
    const phone =
      typeof req.params.phone === "string"
        ? req.params.phone.trim()
        : typeof req.query.phone === "string"
          ? req.query.phone.trim()
          : "";
    if (!phone) return res.status(400).json({ message: "phone is required" });
    const appointments = await Appointment.find({ phone }).sort({
      date: 1,
      time: 1,
    });
    res.json({ appointments });
  } catch (error) {
    next(error);
  }
}

async function getTakenTimes(req, res, next) {
  try {
    const range = dateRange(req.params.date);
    if (!range) {
      return res.status(400).json({ message: "date must use YYYY-MM-DD format" });
    }
    const appointments = await Appointment.find(
      { date: { $gte: range.start, $lt: range.end } },
      { date: 1, time: 1, serviceDuration: 1, _id: 0 },
    ).sort({ time: 1 });
    res.json({ times: appointments });
  } catch (error) {
    next(error);
  }
}

async function getAppointmentsByDate(req, res, next) {
  try {
    const range = dateRange(req.params.date);
    if (!range) {
      return res.status(400).json({ message: "date must use YYYY-MM-DD format" });
    }
    const appointments = await Appointment.find({
      date: { $gte: range.start, $lt: range.end },
    }).sort({ time: 1 });
    res.json({ appointments });
  } catch (error) {
    next(error);
  }
}

router.post("/", crudLimiter, async (req, res, next) => {
  try {
    const error = validateAppointment(req.body || {});
    if (error) return res.status(400).json({ message: error });

    let service;
    let offering;
    if (req.body.serviceCategoryId || req.body.serviceId) {
      if (
        !mongoose.isValidObjectId(req.body.serviceCategoryId) ||
        !mongoose.isValidObjectId(req.body.serviceId)
      ) {
        return res.status(400).json({ message: "valid service selection is required" });
      }
      service = await Service.findOne({
        _id: req.body.serviceCategoryId,
        "services._id": req.body.serviceId,
      });
      offering = service?.services.id(req.body.serviceId);
    } else {
      service = await Service.findOne({ "services.headline": req.body.service });
      offering = service?.services.find(
        (item) => item.headline === req.body.service.trim(),
      );
      if (!offering) {
        const legacyService = await Service.collection.findOne({
          headline: req.body.service.trim(),
        });
        if (legacyService) {
          service = legacyService;
          offering = {
            headline: legacyService.headline,
            time: Number(legacyService.time) || 30,
          };
        }
      }
    }

    if (!offering) {
      return res.status(400).json({ message: "selected service is no longer available" });
    }

    const range = dateRange(req.body.date.trim());
    const candidateStart = Number(req.body.time.slice(0, 2)) * 60 + Number(req.body.time.slice(3, 5));
    const candidateEnd = candidateStart + offering.time;
    const sameDayAppointments = await Appointment.find(
      { date: { $gte: range.start, $lt: range.end } },
      { time: 1, serviceDuration: 1 },
    );
    const overlaps = sameDayAppointments.some((appointment) => {
      const start =
        Number(appointment.time.slice(0, 2)) * 60 +
        Number(appointment.time.slice(3, 5));
      const end = start + (appointment.serviceDuration || 30);
      return candidateStart < end && start < candidateEnd;
    });
    if (overlaps) {
      return res.status(409).json({ message: "appointment time is already taken" });
    }

    const appointment = await Appointment.create({
      fullname: req.body.fullname.trim(),
      phone: req.body.phone.trim(),
      email: typeof req.body.email === "string" ? req.body.email.trim() : "",
      service: `${service.title || service.headline} - ${offering.headline}`,
      serviceDuration: offering.time,
      date: range.start,
      time: req.body.time.trim(),
      details: typeof req.body.details === "string" ? req.body.details.trim() : "",
    });
    res.status(201).json(appointment);
  } catch (error) {
    next(error);
  }
});

router.get("/", browseLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    res.json(await Appointment.find().sort({ date: 1, time: 1 }));
  } catch (error) {
    next(error);
  }
});

router.get(["/phone/:phone", "/search"], browseLimiter, getAppointmentsByPhone);
router.get(
  ["/taken-times/:date", "/taken/:date"],
  browseLimiter,
  getTakenTimes,
);
router.get("/date/:date", browseLimiter, getAppointmentsByDate);

router.patch("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const updates = {};
    for (const field of ["fullname", "phone", "email", "service", "time", "details", "done"]) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (req.body.date !== undefined) {
      const range = dateRange(String(req.body.date).trim());
      if (!range) return res.status(400).json({ message: "date must use YYYY-MM-DD format" });
      updates.date = range.start;
    }
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!appointment) return res.status(404).json({ message: "appointment not found" });
    res.json(appointment);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", crudLimiter, authenticateAccessToken, requireAdmin, async (req, res, next) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) return res.status(404).json({ message: "appointment not found" });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

module.exports = router;