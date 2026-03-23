const redis = require("../config/redis");

const rateLimiter = async (req, res, next) => {
  const key = `rate:${req.ip}`;

  const requests = await redis.incr(key);

  if (requests === 1) {
    await redis.expire(key, 60); // 1 min window
  }

  if (requests > 5) {
    return res.status(429).send("Too many requests");
  }

  next();
};

module.exports = rateLimiter;