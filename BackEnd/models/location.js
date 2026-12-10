const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subTitle: { type: String, required: true },
    shortDescription: { type: String, required: true },
    longDescription: { type: String, required: true },
    location: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      postal: { type: String, required: true },
    },

    mainImage: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
    images: [
      {
        url: String,
        publicId: String,
      },
    ],

    //

    section: [
      {
        title: { type: String, required: true },
        subTitle: { type: String, required: true },
        shortDescription: { type: String, required: true },
        longDescription: { type: String, required: true },
        mainImage: {
          url: { type: String, default: "" },
          publicId: { type: String, default: "" },
        },
        images: [
          {
            url: String,
            publicId: String,
          },
        ],
        extra: { type: String, required: false },
      },
    ],

    extra: { type: String, required: false },
  },
  { versionKey: false },
);

module.exports = mongoose.model("location", locationSchema, "loc");
