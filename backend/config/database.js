const { Pool } = require('pg');
require('dotenv').config();

// Prevent production mode
if (process.env.NODE_ENV === 'production') {
  console.error('❌ PRODUCTION MODE IS DISABLED FOR SAFETY');
  console.error('❌ This is a DEMO/SANDBOX application only');
  console.error('❌ Use NODE_ENV=sandbox or NODE_ENV=development');
  process.exit(1);
}

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'paydemo_sandbox',
  user: process.env.DB_USER || 'paydemo_user',
  password: process.env.DB_PASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err);
});

// Test connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err.message);
  } else {
    console.log('✅ Database connected successfully at', res.rows[0].now);
  }
});

module.exports = pool;
