const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const smsService = require('../services/smsService');
const { isValidMerchantId, isValidAmount, isValidTxnId, sanitizeInput } = require('../config/security');
const { v4: uuidv4 } = require('uuid');
const Joi = require('joi');

/**
 * POST /api/payments/create
 * Create a simulated payment
 */
router.post('/create', async (req, res) => {
  try {
    // Validate input
    const schema = Joi.object({
      amount: Joi.number().positive().max(100000).required(),
      merchant_id: Joi.string().pattern(/^M[0-9]{3,10}$/).required(),
      user_id: Joi.number().integer().positive().required(),
      payment_mode: Joi.string().valid('sandbox_simulated', 'upi_intent_demo').default('sandbox_simulated')
    });
    
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        error: error.details[0].message,
        demo_mode: true
      });
    }
    
    const { amount, merchant_id, user_id, payment_mode } = value;
    
    // Verify merchant exists
    const merchantCheck = await pool.query(
      'SELECT id, name, verified FROM merchants WHERE id = $1',
      [merchant_id]
    );
    
    if (merchantCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Merchant not found',
        demo_mode: true
      });
    }
    
    const merchant = merchantCheck.rows[0];
    
    // Verify user exists
    const userCheck = await pool.query(
      'SELECT id, phone, name FROM users WHERE id = $1',
      [user_id]
    );
    
    if (userCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
        demo_mode: true
      });
    }
    
    const user = userCheck.rows[0];
    
    // Generate transaction ID
    const txnId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // In sandbox mode, auto-approve all payments
    const autoApprove = process.env.AUTO_APPROVE_PAYMENTS === 'true';
    const status = autoApprove ? 'success' : 'pending';
    const completedAt = autoApprove ? new Date() : null;
    
    // Insert transaction
    const txnResult = await pool.query(
      'INSERT INTO transactions (txn_id, user_id, merchant_id, amount, status, payment_mode, completed_at) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [txnId, user_id, merchant_id, amount, status, payment_mode, completedAt]
    );
    
    const transaction = txnResult.rows[0];
    
    // Send SMS notification if payment successful
    if (status === 'success') {
      try {
        await smsService.sendPaymentConfirmation(
          user_id,
          user.phone,
          amount,
          merchant.name,
          txnId
        );
      } catch (smsError) {
        console.error('SMS notification failed:', smsError.message);
        // Don't fail the payment if SMS fails
      }
    }
    
    res.status(201).json({
      success: true,
      demo_mode: true,
      sandbox_warning: '🔶 NO REAL MONEY TRANSFERRED - SANDBOX ONLY 🔶',
      transaction: {
        txn_id: transaction.txn_id,
        amount: parseFloat(transaction.amount),
        merchant_id: transaction.merchant_id,
        merchant_name: merchant.name,
        status: transaction.status,
        payment_mode: transaction.payment_mode,
        created_at: transaction.created_at,
        completed_at: transaction.completed_at
      },
      message: autoApprove ? 'Payment simulated successfully' : 'Payment pending'
    });
    
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

/**
 * GET /api/payments/:txn_id/status
 * Get payment status
 */
router.get('/:txn_id/status', async (req, res) => {
  try {
    const txnId = sanitizeInput(req.params.txn_id);
    
    if (!isValidTxnId(txnId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid transaction ID format',
        demo_mode: true
      });
    }
    
    const result = await pool.query(
      `SELECT t.*, m.name as merchant_name, u.phone as user_phone 
       FROM transactions t 
       JOIN merchants m ON t.merchant_id = m.id 
       JOIN users u ON t.user_id = u.id 
       WHERE t.txn_id = $1`,
      [txnId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Transaction not found',
        demo_mode: true
      });
    }
    
    const txn = result.rows[0];
    
    res.json({
      success: true,
      demo_mode: true,
      transaction: {
        txn_id: txn.txn_id,
        amount: parseFloat(txn.amount),
        merchant_id: txn.merchant_id,
        merchant_name: txn.merchant_name,
        status: txn.status,
        payment_mode: txn.payment_mode,
        created_at: txn.created_at,
        completed_at: txn.completed_at
      }
    });
    
  } catch (error) {
    console.error('Payment status error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

/**
 * GET /api/payments/user/:user_id
 * Get user's payment history
 */
router.get('/user/:user_id', async (req, res) => {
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
      `SELECT t.*, m.name as merchant_name 
       FROM transactions t 
       JOIN merchants m ON t.merchant_id = m.id 
       WHERE t.user_id = $1 
       ORDER BY t.created_at DESC 
       LIMIT 50`,
      [userId]
    );
    
    res.json({
      success: true,
      demo_mode: true,
      transactions: result.rows.map(txn => ({
        txn_id: txn.txn_id,
        amount: parseFloat(txn.amount),
        merchant_id: txn.merchant_id,
        merchant_name: txn.merchant_name,
        status: txn.status,
        payment_mode: txn.payment_mode,
        created_at: txn.created_at,
        completed_at: txn.completed_at
      })),
      count: result.rows.length
    });
    
  } catch (error) {
    console.error('Payment history error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

module.exports = router;
