const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { isValidMerchantId, sanitizeInput } = require('../config/security');
const Joi = require('joi');

/**
 * GET /api/merchants/:merchant_id
 * Lookup merchant by ID
 */
router.get('/:merchant_id', async (req, res) => {
  try {
    const merchantId = sanitizeInput(req.params.merchant_id);
    
    // Validate merchant ID format
    if (!isValidMerchantId(merchantId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid merchant ID format',
        demo_mode: true
      });
    }
    
    // Query merchant
    const result = await pool.query(
      'SELECT id as merchant_id, name, upi_id, logo_url, verified, created_at FROM merchants WHERE id = $1',
      [merchantId]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Merchant not found',
        demo_mode: true
      });
    }
    
    const merchant = result.rows[0];
    
    // Get similar names (for training mode)
    const aliasResult = await pool.query(
      'SELECT alias_name, similarity_score FROM merchant_aliases WHERE merchant_id = $1 ORDER BY similarity_score DESC LIMIT 3',
      [merchantId]
    );
    
    res.json({
      success: true,
      demo_mode: true,
      sandbox_warning: '🔶 SANDBOX ENVIRONMENT - NO REAL TRANSACTIONS 🔶',
      merchant: {
        merchant_id: merchant.merchant_id,
        name: merchant.name,
        upi_id: merchant.upi_id,
        logo_url: merchant.logo_url,
        verified: merchant.verified,
        created_at: merchant.created_at
      },
      similar_names: aliasResult.rows.map(row => ({
        name: row.alias_name,
        similarity: row.similarity_score,
        warning: 'DEMO / NOT REAL'
      }))
    });
    
  } catch (error) {
    console.error('Merchant lookup error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

/**
 * GET /api/merchants
 * List all merchants (for testing)
 */
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id as merchant_id, name, verified, logo_url FROM merchants ORDER BY id'
    );
    
    res.json({
      success: true,
      demo_mode: true,
      sandbox_warning: '🔶 SANDBOX ENVIRONMENT - NO REAL TRANSACTIONS 🔶',
      merchants: result.rows,
      count: result.rows.length
    });
    
  } catch (error) {
    console.error('Merchant list error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      demo_mode: true
    });
  }
});

module.exports = router;
