const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const db = require('../database/db');
const config = require('../config');
const { validateUserConsent, optionalAuth } = require('../middleware/security');

/**
 * POST /api/users/register
 * Register a demo user
 */
router.post('/register', async (req, res) => {
  try {
    const { phone, name, sms_consent = false } = req.body;

    // Validate phone number format
    if (!phone || !/^\+91[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        error: 'Invalid phone number',
        message: 'Phone number must be a valid Indian number (+91XXXXXXXXXX)',
      });
    }

    // Check if user already exists
    const existingUser = await db.query(
      'SELECT id FROM users WHERE phone = $1',
      [phone]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        error: 'User already exists',
        message: 'A user with this phone number already exists',
        user_id: existingUser.rows[0].id,
      });
    }

    // Create user
    const result = await db.query(
      `INSERT INTO users (phone, name, sms_consent) 
       VALUES ($1, $2, $3) 
       RETURNING id, phone, name, sms_consent, created_at`,
      [phone, name, sms_consent]
    );

    const user = result.rows[0];

    // Generate demo JWT token
    const token = jwt.sign(
      { userId: user.id, phone: user.phone },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.status(201).json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        sms_consent: user.sms_consent,
        created_at: user.created_at,
      },
      token,
      demo_mode: true,
      sandbox_warning: 'This is a demo user account - NO REAL DATA',
    });

  } catch (error) {
    console.error('User registration error:', error);
    res.status(500).json({
      error: 'Registration failed',
      message: 'Failed to register user',
    });
  }
});

/**
 * POST /api/users/:user_id/consent
 * Update SMS consent for a user
 */
router.post('/:user_id/consent', validateUserConsent, async (req, res) => {
  try {
    const { user_id } = req.params;
    const { phone, sms_consent } = req.body;

    // Verify user exists and phone matches
    const userResult = await db.query(
      'SELECT id, phone FROM users WHERE id = $1',
      [user_id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Invalid user ID',
      });
    }

    const user = userResult.rows[0];

    if (user.phone !== phone) {
      return res.status(403).json({
        error: 'Phone mismatch',
        message: 'Phone number does not match user record',
      });
    }

    // Update consent
    await db.query(
      'UPDATE users SET sms_consent = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [sms_consent, user_id]
    );

    res.json({
      success: true,
      user_id: user_id,
      sms_consent: sms_consent,
      message: sms_consent 
        ? 'SMS notifications enabled' 
        : 'SMS notifications disabled',
      demo_mode: true,
    });

  } catch (error) {
    console.error('Consent update error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'Failed to update SMS consent',
    });
  }
});

/**
 * GET /api/users/:user_id
 * Get user details
 */
router.get('/:user_id', optionalAuth, async (req, res) => {
  try {
    const { user_id } = req.params;

    const result = await db.query(
      'SELECT id, phone, name, sms_consent, created_at FROM users WHERE id = $1',
      [user_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        message: 'Invalid user ID',
      });
    }

    const user = result.rows[0];

    res.json({
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        sms_consent: user.sms_consent,
        created_at: user.created_at,
      },
      demo_mode: true,
      sandbox_warning: 'This is a demo user - NO REAL DATA',
    });

  } catch (error) {
    console.error('User lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get user details',
    });
  }
});

/**
 * POST /api/users/login
 * Demo login (simplified - no password for demo)
 */
router.post('/login', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        error: 'Phone required',
        message: 'Phone number is required for login',
      });
    }

    const result = await db.query(
      'SELECT id, phone, name, sms_consent FROM users WHERE phone = $1',
      [phone]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'User not found',
        message: 'No user found with this phone number. Please register first.',
      });
    }

    const user = result.rows[0];

    // Generate demo JWT token
    const token = jwt.sign(
      { userId: user.id, phone: user.phone },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.json({
      success: true,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        sms_consent: user.sms_consent,
      },
      token,
      demo_mode: true,
      sandbox_warning: 'This is a demo login - NO REAL AUTHENTICATION',
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      error: 'Login failed',
      message: 'Failed to login',
    });
  }
});

module.exports = router;
