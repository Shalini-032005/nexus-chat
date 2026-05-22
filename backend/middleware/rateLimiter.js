const rateLimit = require('express-rate-limit')

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
})

const messageLimiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Sending messages too quickly.' },
})

module.exports = { apiLimiter, messageLimiter }
