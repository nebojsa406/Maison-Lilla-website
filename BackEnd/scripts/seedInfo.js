require("dotenv").config();
const mongoose = require("mongoose");
const Info = require("../models/info");
const mockInfo = require("../seeds/info");

async function seedInfo() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  await mongoose.connect(process.env.DATABASE_URL);
  const existingInfo = await Info.findOne().select("_id");
  if (existingInfo) {
    console.log("Info data already exists; mock data was not inserted.");
    return;
  }

  await Info.create(mockInfo);
  console.log("Mock info data inserted successfully.");
}

seedInfo()
  .catch((error) => {
    console.error("Failed to seed info data:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
