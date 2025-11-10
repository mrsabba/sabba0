const request = require('supertest');
const app = require('../server');

describe('User API Endpoints', () => {
  
  describe('POST /api/users/register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        phone: '9876543299',
        name: 'Test User New',
        consent_sms: true
      };
      
      const res = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(201);
      
      expect(res.body.success).toBe(true);
      expect(res.body.demo_mode).toBe(true);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.phone).toBe(userData.phone);
      expect(res.body.user.consent_sms).toBe(true);
    });
    
    it('should reject registration with invalid phone', async () => {
      const userData = {
        phone: '123',
        name: 'Test User',
        consent_sms: false
      };
      
      const res = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(400);
      
      expect(res.body.success).toBe(false);
    });
    
    it('should reject duplicate phone registration', async () => {
      const userData = {
        phone: '9876543210',
        name: 'Duplicate User',
        consent_sms: false
      };
      
      const res = await request(app)
        .post('/api/users/register')
        .send(userData)
        .expect(409);
      
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('already exists');
    });
  });
  
  describe('GET /api/users/:user_id', () => {
    it('should return user details for valid ID', async () => {
      const res = await request(app)
        .get('/api/users/1')
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.user).toBeDefined();
      expect(res.body.user.id).toBe(1);
    });
    
    it('should return 404 for non-existent user', async () => {
      const res = await request(app)
        .get('/api/users/9999')
        .expect(404);
      
      expect(res.body.success).toBe(false);
    });
  });
  
  describe('POST /api/users/consent', () => {
    it('should update SMS consent successfully', async () => {
      const consentData = {
        user_id: 1,
        consent_sms: false
      };
      
      const res = await request(app)
        .post('/api/users/consent')
        .send(consentData)
        .expect(200);
      
      expect(res.body.success).toBe(true);
      expect(res.body.user.consent_sms).toBe(false);
    });
    
    it('should reject consent update for non-existent user', async () => {
      const consentData = {
        user_id: 9999,
        consent_sms: true
      };
      
      const res = await request(app)
        .post('/api/users/consent')
        .send(consentData)
        .expect(404);
      
      expect(res.body.success).toBe(false);
    });
  });
});
