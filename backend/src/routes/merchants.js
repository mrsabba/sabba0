const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { validateMerchantId, optionalAuth } = require('../middleware/security');
const config = require('../config');

/**
 * GET /api/merchants/:merchant_id
 * Lookup merchant by ID (from QR code)
 * Returns merchant details with DEMO suffix
 */
router.get('/:merchant_id', validateMerchantId, optionalAuth, async (req, res) => {
  try {
    const { merchant_id } = req.params;
    const includeAliases = req.query.include_aliases === 'true';

    // Query merchant
    const result = await db.query(
      `SELECT id, name, display_name, upi_id, logo_url, verified, category, created_at 
       FROM merchants 
       WHERE id = $1`,
      [merchant_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'Merchant not found',
        message: `No merchant found with ID: ${merchant_id}`,
        demo_mode: config.demo.mode,
      });
    }

    const merchant = result.rows[0];

    // SAFETY CHECK: Ensure display_name has (Demo) suffix
    if (!merchant.display_name.includes('(Demo)')) {
      console.error(`⚠️  SAFETY VIOLATION: Merchant ${merchant.id} missing (Demo) suffix`);
      merchant.display_name = `${merchant.name}${config.demo.suffix}`;
    }

    // Get aliases if requested (for training mode)
    let aliases = [];
    if (includeAliases) {
      const aliasResult = await db.query(
        `SELECT alias_name, similarity_score 
         FROM merchant_aliases 
         WHERE merchant_id = $1 
         ORDER BY similarity_score DESC`,
        [merchant_id]
      );
      aliases = aliasResult.rows;
    }

    res.json({
      merchant_id: merchant.id,
      name: merchant.name,
      display_name: merchant.display_name,
      upi_id: merchant.upi_id,
      logo_url: merchant.logo_url,
      verified: merchant.verified,
      category: merchant.category,
      aliases: aliases,
      demo_mode: true,
      sandbox_warning: 'This is a demo merchant - NO REAL TRANSACTIONS',
    });

  } catch (error) {
    console.error('Merchant lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to lookup merchant',
    });
  }
});

/**
 * GET /api/merchants
 * List all demo merchants
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = parseInt(req.query.offset) || 0;
    const verified = req.query.verified;

    let query = `SELECT id, name, display_name, logo_url, verified, category 
                 FROM merchants`;
    const params = [];

    if (verified !== undefined) {
      query += ` WHERE verified = $1`;
      params.push(verified === 'true');
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    // SAFETY CHECK: Ensure all merchants have (Demo) suffix
    const merchants = result.rows.map(m => {
      if (!m.display_name.includes('(Demo)')) {
        console.error(`⚠️  SAFETY VIOLATION: Merchant ${m.id} missing (Demo) suffix`);
        m.display_name = `${m.name}${config.demo.suffix}`;
      }
      return m;
    });

    res.json({
      merchants,
      count: merchants.length,
      limit,
      offset,
      demo_mode: true,
      sandbox_warning: 'All merchants are demo only - NO REAL TRANSACTIONS',
    });

  } catch (error) {
    console.error('Merchant list error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to list merchants',
    });
  }
});

module.exports = router;
