const request = require('supertest');
const app = require('../server');

describe('Security Features', () => {
  
  describe('Demo Mode Enforcement', () => {
    it('should include demo mode flag in all responses', async () => {
      const res = await request(app)
        .get('/api/merchants')
        .expect(200);
      
      expect(res.body.demo_mode).toBe(true);
    });
    
    it('should include sandbox warning in payment responses', async () => {
      const paymentData = {
        amount: 100,
        merchant_id: 'M001',
        user_id: 1
      };
      
      const res = await request(app)
        .post('/api/payments/create')
        .send(paymentData)
        .expect(201);
      
      expect(res.body.sandbox_warning).toBeDefined();
      expect(res.body.sandbox_warning).toContain('SANDBOX');
    });
  });
  
  describe('Merchant Name Validation', () => {
    it('should ensure all merchants have (Demo) suffix', async () => {
      const res = await request(app)
        .get('/api/merchants')
        .expect(200);
      
      const allHaveDemo = res.body.merchants.every(m => m.name.includes('(Demo)'));
      expect(allHaveDemo).toBe(true);
    });
  });
  
  describe('Input Validation', () => {
    it('should reject SQL injection attempts in merchant ID', async () => {
      const res = await request(app)
        .get('/api/merchants/M001\'; DROP TABLE merchants; --')
        .expect(400);
      
      expect(res.body.success).toBe(false);
    });
    
    it('should validate amount format', async () => {
      const paymentData = {
        amount: 'invalid',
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
  
  describe('Security Headers', () => {
    it('should include security headers', async () => {
      const res = await request(app)
        .get('/health')
        .expect(200);
      
      expect(res.headers['x-demo-mode']).toBe('true');
      expect(res.headers['x-sandbox-warning']).toBeDefined();
    });
  });
});
