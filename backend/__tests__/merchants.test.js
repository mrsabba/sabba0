const request = require('supertest');
const app = require('../server');

describe('Merchant API Endpoints', () => {
  
  describe('GET /api/merchants/:merchant_id', () => {
    it('should return merchant details for valid ID', async () => {
      const res = await request(app)
        .get('/api/merchants/M001')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.demo_mode).toBe(true);
      expect(res.body.merchant).toBeDefined();
      expect(res.body.merchant.merchant_id).toBe('M001');
      expect(res.body.merchant.name).toContain('(Demo)');
      expect(res.body.sandbox_warning).toBeDefined();
    });
    
    it('should return 404 for non-existent merchant', async () => {
      const res = await request(app)
        .get('/api/merchants/M999')
        .expect(404);
      
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Merchant not found');
    });
    
    it('should return 400 for invalid merchant ID format', async () => {
      const res = await request(app)
        .get('/api/merchants/INVALID')
        .expect(400);
      
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Invalid merchant ID');
    });
    
    it('should include similar names for training mode', async () => {
      const res = await request(app)
        .get('/api/merchants/M001')
        .expect(200);
      
      expect(res.body.similar_names).toBeDefined();
      expect(Array.isArray(res.body.similar_names)).toBe(true);
      
      if (res.body.similar_names.length > 0) {
        expect(res.body.similar_names[0].warning).toBe('DEMO / NOT REAL');
      }
    });
  });
  
  describe('GET /api/merchants', () => {
    it('should list all merchants', async () => {
      const res = await request(app)
        .get('/api/merchants')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.demo_mode).toBe(true);
      expect(res.body.merchants).toBeDefined();
      expect(Array.isArray(res.body.merchants)).toBe(true);
      expect(res.body.count).toBeGreaterThan(0);
    });
    
    it('should ensure all merchant names contain (Demo)', async () => {
      const res = await request(app)
        .get('/api/merchants')
        .expect(200);
      
      res.body.merchants.forEach(merchant => {
        expect(merchant.name).toContain('(Demo)');
      });
    });
  });
});
