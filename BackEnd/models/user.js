const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ["admin", "user"], default: "user" },
    sessions: [
      {
        refreshToken: { type: String, required: true, unique: true },
        createdAt: { type: Date, default: Date.now },
        expiresAt: { type: Date },
        userAgent: { type: String },
      },
    ],

    extra: { type: String, required: false },
  },
  { versionKey: false },
);

module.exports = mongoose.model("user", userSchema);
