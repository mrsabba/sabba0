const fs = require('fs');
const path = require('path');
const db = require('./db');

/**
 * Database migration script
 * Runs schema.sql to create tables
 */
async function migrate() {
  console.log('🔄 Starting database migration...');
  
  try {
    // Test connection first
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Execute schema
    await db.query(schema);
    
    console.log('✅ Migration completed successfully');
    console.log('📊 Tables created:');
    console.log('   - users');
    console.log('   - merchants');
    console.log('   - merchant_aliases');
    console.log('   - transactions');
    console.log('   - sms_logs');
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    throw error;
  } finally {
    await db.close();
  }
}

// Run migration if called directly
if (require.main === module) {
  migrate()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = migrate;
