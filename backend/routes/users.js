const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { isValidPhone, sanitizeInput } = require('../config/security');
const Joi = require('joi');

/**
 * POST /api/users/consent
 * Update user SMS consent
 */
router.post('/consent', async (req, res) => {
  try {
    const schema = Joi.object({
      user_id: Joi.number().integer().positive().required(),
      consent_sms: Joi.boolean().required()
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        demo_mode: true
      });
    }
    
    const { user_id, consent_sms } = value;
    
    // Update consent
    const result = await pool.query(
      'UPDATE users SET consent_sms = $1, consent_date = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [consent_sms, new Date(), user_id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        demo_mode: true
      });
    }
    
    res.json({
      success: true,
      demo_mode: true,
      user: {
        id: result.rows[0].id,
        phone: result.rows[0].phone,
        name: result.rows[0].name,
        consent_sms: result.rows[0].consent_sms,
        consent_date: result.rows[0].consent_date
      },
      message: consent_sms ? 'SMS notifications enabled' : 'SMS notifications disabled'
    });
    
  } catch (error) {
    console.error('Consent update error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

/**
 * GET /api/users/:user_id
 * Get user details
 */
router.get('/:user_id', async (req, res) => {
  try {
    const userId = parseInt(req.params.user_id);
    
    if (isNaN(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID',
        demo_mode: true
      });
    }
    
    const result = await pool.query(
      'SELECT id, phone, name, consent_sms, consent_date, created_at FROM users WHERE id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        demo_mode: true
      });
    }
    
    res.json({
      success: true,
      demo_mode: true,
      user: result.rows[0]
    });
    
  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

/**
 * POST /api/users/register
 * Register a new demo user
 */
router.post('/register', async (req, res) => {
  try {
    const schema = Joi.object({
      phone: Joi.string().pattern(/^[6-9]\d{9}$/).required(),
      name: Joi.string().min(2).max(255).required(),
      consent_sms: Joi.boolean().default(false)
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        demo_mode: true
      });
    }
    
    const { phone, name, consent_sms } = value;
    
    // Check if user already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE phone = $1',
      [phone]
    );
    
    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'User with this phone number already exists',
        demo_mode: true
      });
    }
    
    // Create user
    const result = await pool.query(
      'INSERT INTO users (phone, name, consent_sms, consent_date) VALUES ($1, $2, $3, $4) RETURNING *',
      [phone, name, consent_sms, consent_sms ? new Date() : null]
    );
    
    res.status(201).json({
      success: true,
      demo_mode: true,
      user: {
        id: result.rows[0].id,
        phone: result.rows[0].phone,
        name: result.rows[0].name,
        consent_sms: result.rows[0].consent_sms,
        created_at: result.rows[0].created_at
      },
      message: 'Demo user registered successfully'
    });
    
  } catch (error) {
    console.error('User registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

module.exports = router;
