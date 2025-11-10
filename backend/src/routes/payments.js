const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database/db');
const smsService = require('../services/sms.service');
const { 
  validatePaymentCreate, 
  validateTransactionId, 
  strictRateLimiter,
  optionalAuth 
} = require('../middleware/security');

/**
 * POST /api/payments/create
 * Create a simulated payment (SANDBOX ONLY)
 * NO REAL MONEY is processed
 */
router.post('/create', strictRateLimiter, validatePaymentCreate, async (req, res) => {
  const client = await db.getClient();
  
  try {
    await client.query('BEGIN');

    const { amount, merchant_id, user_id, payment_mode = 'sandbox' } = req.body;

    // Verify merchant exists and is demo
    const merchantResult = await client.query(
      'SELECT id, name, display_name, verified FROM merchants WHERE id = $1',
      [merchant_id]
    );

    if (merchantResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        error: 'Merchant not found',
        message: 'Invalid merchant ID',
      });
    }

    const merchant = merchantResult.rows[0];

    // SAFETY CHECK: Ensure merchant has (Demo) suffix
    if (!merchant.display_name.includes('(Demo)')) {
      console.error(`⚠️  SAFETY VIOLATION: Attempting payment to non-demo merchant ${merchant_id}`);
      await client.query('ROLLBACK');
      return res.status(403).json({
        error: 'Invalid merchant',
        message: 'Merchant must be a demo merchant',
      });
    }

    // Verify user exists
    const userResult = await client.query(
      'SELECT id, phone, name, sms_consent FROM users WHERE id = $1',
      [user_id]
    );

    if (userResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        error: 'User not found',
        message: 'Invalid user ID',
      });
    }

    const user = userResult.rows[0];

    // Generate transaction ID
    const txnId = `DEMO${Date.now()}${Math.floor(Math.random() * 10000)}`;

    // SIMULATED PAYMENT: Always succeeds in sandbox mode
    const status = 'success';

    // Create transaction record
    const txnResult = await client.query(
      `INSERT INTO transactions (txn_id, user_id, merchant_id, amount, status, payment_mode, metadata) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id, txn_id, amount, status, created_at`,
      [
        txnId,
        user_id,
        merchant_id,
        amount,
        status,
        payment_mode,
        JSON.stringify({ simulated: true, demo_mode: true })
      ]
    );

    const transaction = txnResult.rows[0];

    await client.query('COMMIT');

    // Send SMS notification (async, don't wait)
    if (status === 'success') {
      smsService.sendPaymentConfirmation({
        userId: user.id,
        phone: user.phone,
        amount: parseFloat(amount),
        merchantName: merchant.display_name,
        txnId: txnId,
        hasConsent: user.sms_consent,
      }).catch(err => console.error('SMS notification failed:', err));
    }

    res.status(201).json({
      success: true,
      transaction: {
        id: transaction.id,
        txn_id: transaction.txn_id,
        amount: parseFloat(transaction.amount),
        status: transaction.status,
        merchant: {
          id: merchant.id,
          name: merchant.display_name,
        },
        created_at: transaction.created_at,
      },
      demo_mode: true,
      sandbox_warning: 'This is a SIMULATED payment - NO REAL MONEY was transferred',
      message: `Payment of ₹${amount} to ${merchant.display_name} simulated successfully`,
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Payment creation error:', error);
    res.status(500).json({
      error: 'Payment failed',
      message: 'Failed to process simulated payment',
    });
  } finally {
    client.release();
  }
});

/**
 * GET /api/payments/:txn_id/status
 * Get payment status
 */
router.get('/:txn_id/status', validateTransactionId, optionalAuth, async (req, res) => {
  try {
    const { txn_id } = req.params;

    const result = await db.query(
      `SELECT t.id, t.txn_id, t.amount, t.status, t.payment_mode, t.created_at,
              m.id as merchant_id, m.display_name as merchant_name,
              u.name as user_name
       FROM transactions t
       JOIN merchants m ON t.merchant_id = m.id
       JOIN users u ON t.user_id = u.id
       WHERE t.txn_id = $1`,
      [txn_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Transaction not found',
        message: `No transaction found with ID: ${txn_id}`,
      });
    }

    const transaction = result.rows[0];

    res.json({
      transaction: {
        id: transaction.id,
        txn_id: transaction.txn_id,
        amount: parseFloat(transaction.amount),
        status: transaction.status,
        payment_mode: transaction.payment_mode,
        merchant: {
          id: transaction.merchant_id,
          name: transaction.merchant_name,
        },
        user_name: transaction.user_name,
        created_at: transaction.created_at,
      },
      demo_mode: true,
      sandbox_warning: 'This is a demo transaction - NO REAL MONEY',
    });

  } catch (error) {
    console.error('Transaction status error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get transaction status',
    });
  }
});

/**
 * GET /api/payments/user/:user_id
 * Get user's transaction history
 */
router.get('/user/:user_id', optionalAuth, async (req, res) => {
  try {
    const { user_id } = req.params;
    const limit = Math.min(parseInt(req.query.limit) || 20, 100);
    const offset = parseInt(req.query.offset) || 0;

    const result = await db.query(
      `SELECT t.id, t.txn_id, t.amount, t.status, t.payment_mode, t.created_at,
              m.id as merchant_id, m.display_name as merchant_name, m.logo_url
       FROM transactions t
       JOIN merchants m ON t.merchant_id = m.id
       WHERE t.user_id = $1
       ORDER BY t.created_at DESC
       LIMIT $2 OFFSET $3`,
      [user_id, limit, offset]
    );

    const transactions = result.rows.map(t => ({
      id: t.id,
      txn_id: t.txn_id,
      amount: parseFloat(t.amount),
      status: t.status,
      payment_mode: t.payment_mode,
      merchant: {
        id: t.merchant_id,
        name: t.merchant_name,
        logo_url: t.logo_url,
      },
      created_at: t.created_at,
    }));

    res.json({
      transactions,
      count: transactions.length,
      limit,
      offset,
      demo_mode: true,
      sandbox_warning: 'All transactions are demo only - NO REAL MONEY',
    });

  } catch (error) {
    console.error('Transaction history error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to get transaction history',
    });
  }
});

module.exports = router;
