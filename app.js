const express = require("express");
require("dotenv").config();

const passport = require("passport");
require("./config/passport");

const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());
app.use(passport.initialize());

app.use("/auth", authRoutes);

app.get("/", (req, res) => {
  res.send("API is running...");
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const connectDB = require("./config/db");
connectDB(); 

const userRoutes = require("./routes/userRoutes");
app.use("/users", userRoutes);

const limiter = require("./middleware/rateLimiter");
app.use("/users", limiter);