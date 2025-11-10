const request = require('supertest');
const app = require('../server');

describe('Payment API Endpoints', () => {
  
  describe('POST /api/payments/create', () => {
    it('should create a simulated payment successfully', async () => {
      const paymentData = {
        amount: 100.50,
        merchant_id: 'M001',
        user_id: 1,
        payment_mode: 'sandbox_simulated'
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(201);
      
      expect(res.body.success).toBe(true);
      expect(res.body.demo_mode).toBe(true);
      expect(res.body.sandbox_warning).toBeDefined();
      expect(res.body.transaction).toBeDefined();
      expect(res.body.transaction.txn_id).toMatch(/^TXN/);
      expect(res.body.transaction.amount).toBe(100.50);
      expect(res.body.transaction.status).toBe('success');
    });
    
    it('should reject payment with invalid amount', async () => {
      const paymentData = {
        amount: -50,
        merchant_id: 'M001',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(400);
      
      expect(res.body.success).toBe(false);
    });
    
    it('should reject payment with invalid merchant ID', async () => {
      const paymentData = {
        amount: 100,
        merchant_id: 'INVALID',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(400);
      
      expect(res.body.success).toBe(false);
    });
    
    it('should reject payment for non-existent merchant', async () => {
      const paymentData = {
        amount: 100,
        merchant_id: 'M999',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(404);
      
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Merchant not found');
    });
    
    it('should reject payment with amount exceeding limit', async () => {
      const paymentData = {
        amount: 150000,
        merchant_id: 'M001',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(400);
      
      expect(res.body.success).toBe(false);
    });
  });
  
  describe('GET /api/payments/:txn_id/status', () => {
    let txnId;
    
    beforeAll(async () => {
      const paymentData = {
        amount: 50,
        merchant_id: 'M001',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData);
      
      txnId = res.body.transaction.txn_id;
    });
    
    it('should return payment status for valid transaction', async () => {
      const res = await request(app)
        .get(`/api/payments/${txnId}/status`)
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.transaction).toBeDefined();
      expect(res.body.transaction.txn_id).toBe(txnId);
    });
    
    it('should return 404 for non-existent transaction', async () => {
      const res = await request(app)
        .get('/api/payments/TXN9999999999/status')
        .expect(404);
      
      expect(res.body.success).toBe(false);
    });
  });
  
  describe('GET /api/payments/user/:user_id', () => {
    it('should return payment history for user', async () => {
      const res = await request(app)
        .get('/api/payments/user/1')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.demo_mode).toBe(true);
      expect(res.body.transactions).toBeDefined();
      expect(Array.isArray(res.body.transactions)).toBe(true);
    });
    
    it('should return empty array for user with no transactions', async () => {
      const res = await request(app)
        .get('/api/payments/user/999')
        .expect(200);
      
      expect(res.body.transactions).toEqual([]);
      expect(res.body.count).toBe(0);
    });
  });
});
