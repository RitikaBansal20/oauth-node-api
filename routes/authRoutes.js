const express = require("express");
const router = express.Router();

const passport = require("passport");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const redis = require("../config/redis");

// Google Login
router.get("/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// Google Callback
router.get("/google/callback",
  passport.authenticate("google", { session: false }),
  async (req, res) => {

    // Access Token
    const accessToken = jwt.sign(
      { id: req.user._id, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    // Refresh Token
    const refreshToken = uuidv4();

    // Store in Redis
    await redis.set(
      `refresh:${refreshToken}`,
      req.user._id,
      "EX",
      7 * 24 * 60 * 60
    );

    res.json({
      message: "Login Success",
      accessToken,
      refreshToken
    });
  }
);

// Refresh Token
router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body;

  const userId = await redis.get(`refresh:${refreshToken}`);

  if (!userId) return res.status(403).send("Invalid refresh token");

  const newAccessToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ accessToken: newAccessToken });
});

// Logout
router.post("/logout", async (req, res) => {
  const token = req.headers.authorization;

  await redis.set(`blacklist:${token}`, "true", "EX", 3600);

  res.send("Logged out");
});

module.exports = router;  