const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { apiLimiter, paymentLimiter, helmetConfig } = require('./config/security');
const merchantRoutes = require('./routes/merchants');
const paymentRoutes = require('./routes/payments');
const userRoutes = require('./routes/users');

// Prevent production mode
if (process.env.NODE_ENV === 'production') {
  console.error('❌ PRODUCTION MODE IS DISABLED FOR SAFETY');
  console.error('❌ This is a DEMO/SANDBOX application only');
  console.error('❌ Use NODE_ENV=sandbox or NODE_ENV=development');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmetConfig);
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
  credentials: true
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', apiLimiter);
app.use('/api/payments/', paymentLimiter);

// Demo mode banner middleware
app.use((req, res, next) => {
  res.setHeader('X-Demo-Mode', 'true');
  res.setHeader('X-Sandbox-Warning', process.env.SANDBOX_BANNER_TEXT || 'SANDBOX ENVIRONMENT');
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    demo_mode: true,
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    warning: '🔶 SANDBOX ENVIRONMENT - NO REAL TRANSACTIONS 🔶'
  });
});

// API routes
app.use('/api/merchants', merchantRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'PayDemo-Sandbox API',
    version: '1.0.0',
    demo_mode: true,
    warning: '🔶 SANDBOX ENVIRONMENT - NO REAL TRANSACTIONS 🔶',
    endpoints: {
      health: 'GET /health',
      merchants: {
        list: 'GET /api/merchants',
        get: 'GET /api/merchants/:merchant_id'
      },
      payments: {
        create: 'POST /api/payments/create',
        status: 'GET /api/payments/:txn_id/status',
        history: 'GET /api/payments/user/:user_id'
      },
      users: {
        get: 'GET /api/users/:user_id',
        register: 'POST /api/users/register',
        consent: 'POST /api/users/consent'
      }
    },
    documentation: 'See README.md for full API documentation'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    demo_mode: true
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    demo_mode: true,
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('🔶 PayDemo-Sandbox Backend Server 🔶');
  console.log('='.repeat(60));
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔒 Demo Mode: ${process.env.DEMO_MODE === 'true' ? 'ENABLED' : 'DISABLED'}`);
  console.log(`📱 SMS: ${process.env.SMS_ENABLED === 'true' ? 'ENABLED' : 'DISABLED (simulated)'}`);
  console.log('\n⚠️  WARNING: This is a SANDBOX environment');
  console.log('⚠️  NO REAL MONEY TRANSACTIONS');
  console.log('⚠️  FOR EDUCATIONAL/TESTING PURPOSES ONLY');
  console.log('='.repeat(60) + '\n');
});

module.exports = app;
