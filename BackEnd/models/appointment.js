const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    fullname: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: false, trim: true, lowercase: true },
    service: { type: String, required: true, trim: true },
    serviceDuration: { type: Number, required: true, min: 1, default: 30 },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    details: { type: String, required: false, trim: true, default: "" },
    done: { type: Boolean, default: false },
  },
  { versionKey: false },
);

module.exports = mongoose.model("Appointment", appointmentSchema);
