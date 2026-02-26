const express = require("express");
const cors = require("cors");

const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "success", message: "API is running", data: null });
});

app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);

app.use(errorHandler);

module.exports = app;