const pool = require('../config/database');

const seedData = {
  merchants: [
    {
      id: 'M001',
      name: 'Raj Electronics (Demo)',
      upi_id: 'rajelectronics@sandbox',
      logo_url: 'https://via.placeholder.com/150/0000FF/FFFFFF?text=RE',
      verified: true
    },
    {
      id: 'M002',
      name: 'Sharma Grocery Store (Demo)',
      upi_id: 'sharmagrocery@sandbox',
      logo_url: 'https://via.placeholder.com/150/00FF00/FFFFFF?text=SG',
      verified: true
    },
    {
      id: 'M003',
      name: 'Mumbai Cafe (Demo)',
      upi_id: 'mumbaicafe@sandbox',
      logo_url: 'https://via.placeholder.com/150/FF0000/FFFFFF?text=MC',
      verified: true
    },
    {
      id: 'M004',
      name: 'Delhi Fashion Hub (Demo)',
      upi_id: 'delhifashion@sandbox',
      logo_url: 'https://via.placeholder.com/150/FFA500/FFFFFF?text=DF',
      verified: true
    },
    {
      id: 'M005',
      name: 'Unverified Shop (Demo)',
      upi_id: 'unverified@sandbox',
      logo_url: 'https://via.placeholder.com/150/808080/FFFFFF?text=US',
      verified: false
    },
    {
      id: 'M006',
      name: 'Bangalore Tech Store (Demo)',
      upi_id: 'bangaloretech@sandbox',
      logo_url: 'https://via.placeholder.com/150/800080/FFFFFF?text=BT',
      verified: true
    }
  ],
  
  merchant_aliases: [
    { merchant_id: 'M001', alias_name: 'Raj Electroniks (Demo)', similarity_score: 0.95 },
    { merchant_id: 'M001', alias_name: 'Raaj Electronics (Demo)', similarity_score: 0.90 },
    { merchant_id: 'M002', alias_name: 'Sharma Grocerry (Demo)', similarity_score: 0.92 },
    { merchant_id: 'M003', alias_name: 'Mumbai Caffe (Demo)', similarity_score: 0.93 },
  ],
  
  users: [
    { phone: '9876543210', name: 'Test User 1', consent_sms: true, consent_date: new Date() },
    { phone: '9876543211', name: 'Test User 2', consent_sms: false, consent_date: null },
    { phone: '9876543212', name: 'परीक्षण उपयोगकर्ता 3', consent_sms: true, consent_date: new Date() },
  ]
};

async function seedDatabase() {
  console.log('🌱 Seeding database with demo data...');
  
  try {
    // Clear existing data
    console.log('  Clearing existing data...');
    await pool.query('DELETE FROM sms_logs');
    await pool.query('DELETE FROM transactions');
    await pool.query('DELETE FROM merchant_aliases');
    await pool.query('DELETE FROM users');
    await pool.query('DELETE FROM merchants');
    
    // Seed merchants
    console.log('  Seeding merchants...');
    for (const merchant of seedData.merchants) {
      await pool.query(
        'INSERT INTO merchants (id, name, upi_id, logo_url, verified) VALUES ($1, $2, $3, $4, $5)',
        [merchant.id, merchant.name, merchant.upi_id, merchant.logo_url, merchant.verified]
      );
    }
    
    // Seed merchant aliases
    console.log('  Seeding merchant aliases...');
    for (const alias of seedData.merchant_aliases) {
      await pool.query(
        'INSERT INTO merchant_aliases (merchant_id, alias_name, similarity_score) VALUES ($1, $2, $3)',
        [alias.merchant_id, alias.alias_name, alias.similarity_score]
      );
    }
    
    // Seed users
    console.log('  Seeding users...');
    for (const user of seedData.users) {
      await pool.query(
        'INSERT INTO users (phone, name, consent_sms, consent_date) VALUES ($1, $2, $3, $4)',
        [user.phone, user.name, user.consent_sms, user.consent_date]
      );
    }
    
    console.log('✅ Database seeded successfully');
    console.log('\n📊 Seed Summary:');
    console.log(`  - ${seedData.merchants.length} merchants`);
    console.log(`  - ${seedData.merchant_aliases.length} merchant aliases`);
    console.log(`  - ${seedData.users.length} users`);
    console.log('\n🔐 Test Credentials:');
    console.log('  Phone: 9876543210 (SMS consent: YES)');
    console.log('  Phone: 9876543211 (SMS consent: NO)');
    console.log('  Phone: 9876543212 (SMS consent: YES, Hindi name)');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    console.error(error);
    process.exit(1);
  }
}

seedDatabase();
