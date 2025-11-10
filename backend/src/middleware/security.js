const rateLimit = require('express-rate-limit');
const { body, param, validationResult } = require('express-validator');
const config = require('../config');

/**
 * Security middleware for PayDemo-Sandbox
 */

/**
 * Rate limiter middleware
 */
const rateLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: {
    error: 'Too many requests from this IP, please try again later.',
    retryAfter: config.rateLimit.windowMs / 1000,
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Strict rate limiter for sensitive operations
 */
const strictRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    error: 'Too many attempts, please try again later.',
  },
});

/**
 * Validation error handler
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors.array(),
    });
  }
  next();
};

/**
 * Merchant ID validation
 */
const validateMerchantId = [
  param('merchant_id')
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 })
    .matches(/^[A-Z0-9_-]+$/i)
    .withMessage('Invalid merchant ID format'),
  handleValidationErrors,
];

/**
 * Payment creation validation
 */
const validatePaymentCreate = [
  body('amount')
    .isFloat({ min: 1, max: 100000 })
    .withMessage('Amount must be between 1 and 100000'),
  body('merchant_id')
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Invalid merchant ID'),
  body('user_id')
    .isUUID()
    .withMessage('Invalid user ID'),
  body('payment_mode')
    .optional()
    .isIn(['sandbox', 'upi_intent_demo'])
    .withMessage('Invalid payment mode'),
  handleValidationErrors,
];

/**
 * User consent validation
 */
const validateUserConsent = [
  body('phone')
    .isMobilePhone('en-IN')
    .withMessage('Invalid Indian phone number'),
  body('sms_consent')
    .isBoolean()
    .withMessage('SMS consent must be boolean'),
  handleValidationErrors,
];

/**
 * Transaction ID validation
 */
const validateTransactionId = [
  param('txn_id')
    .isString()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Invalid transaction ID'),
  handleValidationErrors,
];

/**
 * Demo mode enforcement middleware
 * Ensures all responses include demo indicators
 */
const enforceDemoMode = (req, res, next) => {
  if (config.demo.mode) {
    // Add demo header to all responses
    res.setHeader('X-Demo-Mode', 'true');
    res.setHeader('X-Sandbox-Warning', 'This is a demo/sandbox environment - NO REAL TRANSACTIONS');
  }
  next();
};

/**
 * HTTPS enforcement (in production-like environments)
 */
const enforceHttps = (req, res, next) => {
  if (config.security.httpsOnly && !req.secure && req.get('x-forwarded-proto') !== 'https') {
    return res.status(403).json({
      error: 'HTTPS required',
      message: 'This API requires HTTPS connection',
    });
  }
  next();
};

/**
 * Simple JWT verification (demo purposes)
 */
const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'No token provided',
    });
  }

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'Invalid token',
      message: 'Token verification failed',
    });
  }
};

/**
 * Optional authentication (doesn't fail if no token)
 */
const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      req.user = decoded;
    } catch (error) {
      // Ignore invalid token in optional auth
    }
  }
  next();
};

module.exports = {
  rateLimiter,
  strictRateLimiter,
  validateMerchantId,
  validatePaymentCreate,
  validateUserConsent,
  validateTransactionId,
  enforceDemoMode,
  enforceHttps,
  verifyToken,
  optionalAuth,
  handleValidationErrors,
};
