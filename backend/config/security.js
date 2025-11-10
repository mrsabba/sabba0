const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

// Rate limiter configuration
const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs: windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    max: max || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: message || 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// General API rate limiter
const apiLimiter = createRateLimiter(900000, 100);

// Strict rate limiter for payment endpoints
const paymentLimiter = createRateLimiter(900000, 20, 'Too many payment requests, please try again later.');

// SMS rate limiter
const smsLimiter = createRateLimiter(3600000, 5, 'Too many SMS requests, please try again later.');

// Helmet security headers
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", 'data:', 'https:'],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
});

// Input sanitization helper
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input.trim().replace(/[<>]/g, '');
};

// Validate merchant ID format
const isValidMerchantId = (merchantId) => {
  return /^M[0-9]{3,10}$/.test(merchantId);
};

// Validate transaction ID format
const isValidTxnId = (txnId) => {
  return /^TXN[0-9A-Z]{10,20}$/.test(txnId);
};

// Validate phone number (Indian format)
const isValidPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

// Validate amount (positive number, max 2 decimal places)
const isValidAmount = (amount) => {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0 && num <= 100000 && /^\d+(\.\d{1,2})?$/.test(amount.toString());
};

module.exports = {
  apiLimiter,
  paymentLimiter,
  smsLimiter,
  helmetConfig,
  sanitizeInput,
  isValidMerchantId,
  isValidTxnId,
  isValidPhone,
  isValidAmount,
};
