const express = require("express");
const app = express();
const mongoose = require("mongoose");
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

const requiredEnvVars = [
  "DATABASE_URL",
  "ACCESS_TOKEN_SECRET",
  "REFRESH_TOKEN_SECRET",
  "FRONTEND_ORIGIN",
  "PORT",
  "CLOUD_NAME",
  "CLOUD_API_KEY",
  "CLOUD_API_SECRET",
];
for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    console.error(`missing required env variable ${key}`);
    process.exit(1);
  }
}
console.log("all required env variables are present");

const db = mongoose.connection;
db.on("error", (err) => console.error(err));
db.once("open", () => console.log("connected to data base"));

app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
const frontendOrigin = process.env.FRONTEND_ORIGIN.replace(/\/+$/, "");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === frontendOrigin) {
        return callback(null, true);
      }
      const error = new Error("origin not allowed");
      error.status = 403;
      callback(error);
    },
    credentials: true,
  }),
);
app.set("trust proxy", 1);

//-------routes-------\\

//user routes
const userRoutes = require("./routes/userRoute");
app.use("/user", userRoutes);

const appointmentsRoutes = require("./routes/appointmentsRoute");
app.use("/appointments", appointmentsRoutes);

//service routes

//services routes
const servicesRoutes = require("./routes/servicesRoute");
app.use("/services", servicesRoutes);

const infoRoutes = require("./routes/infoRoute");
app.use("/info", infoRoutes);

const locationRoutes = require("./routes/locationRoute");
app.use("/locations", locationRoutes);

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  await mongoose.connect(process.env.DATABASE_URL);

  app.listen(Number(process.env.PORT), () =>
    console.log(`server has started on port ${process.env.PORT}`),
  );
}

startServer().catch((error) => {
  console.error("failed to start server:", error);
  process.exit(1);
});
