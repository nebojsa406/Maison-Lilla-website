const mongoose = require("mongoose");

const daySchema = new mongoose.Schema(
  {
    openTime: { type: String, default: "" },
    closeTime: { type: String, default: "" },
    isOpen: { type: Boolean, default: false },
  },
  { _id: false },
);

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, default: "" },
    publicId: { type: String, default: "" },
  },
  { _id: false },
);

const infoSchema = new mongoose.Schema(
  {
    mainImage: { type: imageSchema, default: () => ({}) },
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
    workTime: {
      monday: { type: daySchema, default: () => ({}) },
      tuesday: { type: daySchema, default: () => ({}) },
      wednesday: { type: daySchema, default: () => ({}) },
      thursday: { type: daySchema, default: () => ({}) },
      friday: { type: daySchema, default: () => ({}) },
      saturday: { type: daySchema, default: () => ({}) },
      sunday: { type: daySchema, default: () => ({}) },
    },
    extra: { type: String, default: "" },
  },
  { versionKey: false },
);

module.exports = mongoose.model("info", infoSchema, "info");
