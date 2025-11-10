require('dotenv').config();

/**
 * Configuration module for PayDemo-Sandbox
 * SAFETY: Production mode is DISABLED by design
 */

const config = {
  env: process.env.NODE_ENV || 'sandbox',
  
  server: {
    port: parseInt(process.env.PORT, 10) || 3000,
    host: process.env.HOST || 'localhost',
  },
  
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 5432,
    database: process.env.DB_NAME || 'paydemo_sandbox',
    user: process.env.DB_USER || 'paydemo_user',
    password: process.env.DB_PASSWORD || 'demo_password',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'demo_jwt_secret_change_me',
    expiresIn: '24h',
  },
  
  sms: {
    enabled: process.env.SMS_ENABLED === 'true',
    provider: 'twilio',
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      phoneNumber: process.env.TWILIO_PHONE_NUMBER,
    },
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100,
  },
  
  security: {
    corsOrigin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    httpsOnly: process.env.HTTPS_ONLY === 'true',
  },
  
  demo: {
    mode: process.env.DEMO_MODE !== 'false',
    suffix: process.env.DEMO_SUFFIX || ' (Demo)',
    showBanner: process.env.SHOW_SANDBOX_BANNER !== 'false',
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

// SAFETY CHECK: Prevent production mode
if (config.env === 'production') {
  console.error('❌ PRODUCTION MODE IS DISABLED FOR SAFETY');
  console.error('❌ This is a DEMO/SANDBOX application only');
  console.error('❌ Set NODE_ENV to "sandbox" or "development"');
  process.exit(1);
}

// Validate demo mode is enabled
if (!config.demo.mode) {
  console.warn('⚠️  WARNING: Demo mode is disabled. This is unsafe for a sandbox app.');
}

module.exports = config;
