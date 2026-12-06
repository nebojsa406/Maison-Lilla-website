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
];
for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    console.error(`missing required env variable ${key}`);
    process.exit(1);
  }
}
console.log("all required env variables are present");

mongoose.connect(process.env.DATABASE_URL);
const db = mongoose.connection;
db.on("error", (err) => console.error(err));
db.once("open", () => console.log("connected to data base"));

app.use(express.json()); //allow middleware
app.use(cookieParser());
app.use(cors({ origin: process.env.FRONTEND_ORIGIN, credentials: true })); //to not block front end connection to back end if they are different origin
app.set("trust proxy", 1);

//-------routes-------\\

//user routes
const userRoutes = require("./routes/userRoute");
app.use("/user", userRoutes);

//info routes
const infoRoutes = require("./routes/infoRoute");
app.use("/info", infoRoutes);

//location routes
const locationRoutes = require("./routes/locationRoute");
app.use("/locations", locationRoutes);

//services routes
const servicesRoutes = require("./routes/servicesRoute");
app.use("/services", servicesRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

//port
app.listen(process.env.PORT, () =>
  console.log(`server has started on port ${process.env.PORT}`),
);
