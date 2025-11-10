const db = require('./db');
const config = require('../config');

/**
 * Seed database with demo data
 * IMPORTANT: All merchants include "(Demo)" suffix
 */
async function seed() {
  console.log('🌱 Seeding database with demo data...');
  
  try {
    // Test connection
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // Clear existing data (for fresh seed)
    console.log('🗑️  Clearing existing data...');
    await db.query('TRUNCATE users, merchants, merchant_aliases, transactions, sms_logs CASCADE');

    // Seed demo users
    console.log('👥 Creating demo users...');
    const users = [
      { phone: '+919876543210', name: 'Demo User 1', sms_consent: true },
      { phone: '+919876543211', name: 'Demo User 2', sms_consent: false },
      { phone: '+919876543212', name: 'Test User', sms_consent: true },
    ];

    for (const user of users) {
      await db.query(
        'INSERT INTO users (phone, name, sms_consent) VALUES ($1, $2, $3)',
        [user.phone, user.name, user.sms_consent]
      );
    }

    // Seed demo merchants (ALL with "(Demo)" suffix)
    console.log('🏪 Creating demo merchants...');
    const merchants = [
      {
        id: 'M001',
        name: 'Grocery Store',
        display_name: 'Grocery Store (Demo)',
        upi_id: 'grocerystore.demo@paytm',
        logo_url: 'https://via.placeholder.com/100?text=Grocery',
        verified: true,
        category: 'retail',
      },
      {
        id: 'M002',
        name: 'Coffee Shop',
        display_name: 'Coffee Shop (Demo)',
        upi_id: 'coffeeshop.demo@paytm',
        logo_url: 'https://via.placeholder.com/100?text=Coffee',
        verified: true,
        category: 'food',
      },
      {
        id: 'M003',
        name: 'Electronics Store',
        display_name: 'Electronics Store (Demo)',
        upi_id: 'electronics.demo@paytm',
        logo_url: 'https://via.placeholder.com/100?text=Electronics',
        verified: true,
        category: 'electronics',
      },
      {
        id: 'M004',
        name: 'Pharmacy',
        display_name: 'Pharmacy (Demo)',
        upi_id: 'pharmacy.demo@paytm',
        logo_url: 'https://via.placeholder.com/100?text=Pharmacy',
        verified: true,
        category: 'healthcare',
      },
      {
        id: 'M005',
        name: 'Unverified Shop',
        display_name: 'Unverified Shop (Demo)',
        upi_id: null,
        logo_url: 'https://via.placeholder.com/100?text=Unverified',
        verified: false,
        category: 'other',
      },
    ];

    for (const merchant of merchants) {
      await db.query(
        `INSERT INTO merchants (id, name, display_name, upi_id, logo_url, verified, category) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [merchant.id, merchant.name, merchant.display_name, merchant.upi_id, 
         merchant.logo_url, merchant.verified, merchant.category]
      );
    }

    // Seed merchant aliases (for similar-name training)
    console.log('🔤 Creating merchant aliases for training...');
    const aliases = [
      { merchant_id: 'M001', alias_name: 'Grocery Stor (Demo)', similarity_score: 0.95 },
      { merchant_id: 'M001', alias_name: 'Grocerry Store (Demo)', similarity_score: 0.90 },
      { merchant_id: 'M002', alias_name: 'Coffe Shop (Demo)', similarity_score: 0.92 },
      { merchant_id: 'M003', alias_name: 'Electronic Store (Demo)', similarity_score: 0.88 },
    ];

    for (const alias of aliases) {
      await db.query(
        `INSERT INTO merchant_aliases (merchant_id, alias_name, similarity_score) 
         VALUES ($1, $2, $3)`,
        [alias.merchant_id, alias.alias_name, alias.similarity_score]
      );
    }

    // Seed some sample transactions
    console.log('💳 Creating sample transactions...');
    const userResult = await db.query('SELECT id FROM users LIMIT 1');
    if (userResult.rows.length > 0) {
      const userId = userResult.rows[0].id;
      
      const transactions = [
        { merchant_id: 'M001', amount: 250.50, status: 'success' },
        { merchant_id: 'M002', amount: 120.00, status: 'success' },
        { merchant_id: 'M003', amount: 5499.99, status: 'success' },
      ];

      for (const txn of transactions) {
        const txnId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;
        await db.query(
          `INSERT INTO transactions (txn_id, user_id, merchant_id, amount, status, payment_mode) 
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [txnId, userId, txn.merchant_id, txn.amount, txn.status, 'sandbox']
        );
      }
    }

    console.log('✅ Seeding completed successfully');
    console.log('📊 Demo data created:');
    console.log(`   - ${users.length} demo users`);
    console.log(`   - ${merchants.length} demo merchants (all with "(Demo)" suffix)`);
    console.log(`   - ${aliases.length} merchant aliases for training`);
    console.log('   - Sample transactions');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    throw error;
  } finally {
    await db.close();
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

module.exports = seed;
