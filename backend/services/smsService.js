const pool = require('../config/database');
require('dotenv').config();

class SMSService {
  constructor() {
    this.enabled = process.env.SMS_ENABLED === 'true';
    this.provider = process.env.SMS_PROVIDER || 'twilio';
    
    if (this.enabled && this.provider === 'twilio') {
      try {
        const twilio = require('twilio');
        this.client = twilio(
          process.env.TWILIO_ACCOUNT_SID,
          process.env.TWILIO_AUTH_TOKEN
        );
        this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
      } catch (error) {
        console.warn('⚠️  Twilio not configured properly:', error.message);
        this.enabled = false;
      }
    }
  }

  /**
   * Send SMS with consent check
   * @param {number} userId - User ID
   * @param {string} phone - Phone number
   * @param {string} message - SMS message
   * @returns {Promise<Object>} Result object
   */
  async sendSMS(userId, phone, message) {
    // Check user consent
    const consentCheck = await pool.query(
      'SELECT consent_sms FROM users WHERE id = $1',
      [userId]
    );
    
    if (consentCheck.rows.length === 0) {
      throw new Error('User not found');
    }
    
    if (!consentCheck.rows[0].consent_sms) {
      console.log(`📵 SMS not sent to user ${userId} - no consent`);
      await this.logSMS(userId, phone, message, 'skipped_no_consent', null, null);
      return { success: false, reason: 'no_consent' };
    }
    
    // Add demo prefix to message
    const demoMessage = `[Demo] ${message} — This is a sandbox message.`;
    
    if (!this.enabled) {
      console.log(`📱 SMS (SIMULATED) to ${phone}: ${demoMessage}`);
      await this.logSMS(userId, phone, demoMessage, 'simulated', 'console', 'Simulated in sandbox mode');
      return { success: true, simulated: true };
    }
    
    try {
      if (this.provider === 'twilio') {
        const result = await this.client.messages.create({
          body: demoMessage,
          from: this.fromNumber,
          to: `+91${phone}` // Assuming Indian numbers
        });
        
        await this.logSMS(userId, phone, demoMessage, 'sent', 'twilio', JSON.stringify(result));
        console.log(`✅ SMS sent to ${phone} via Twilio`);
        return { success: true, messageId: result.sid };
      }
      
      // Add MSG91 or other providers here
      throw new Error('Unsupported SMS provider');
      
    } catch (error) {
      console.error(`❌ SMS send failed to ${phone}:`, error.message);
      await this.logSMS(userId, phone, demoMessage, 'failed', this.provider, error.message);
      return { success: false, error: error.message };
    }
  }

  /**
   * Send payment confirmation SMS
   * @param {number} userId - User ID
   * @param {string} phone - Phone number
   * @param {number} amount - Payment amount
   * @param {string} merchantName - Merchant name
   * @param {string} txnId - Transaction ID
   * @returns {Promise<Object>} Result object
   */
  async sendPaymentConfirmation(userId, phone, amount, merchantName, txnId) {
    const message = `Payment of ₹${amount} to ${merchantName} successful. Txn: ${txnId}`;
    return await this.sendSMS(userId, phone, message);
  }

  /**
   * Log SMS to database
   */
  async logSMS(userId, phone, message, status, provider, providerResponse) {
    try {
      await pool.query(
        'INSERT INTO sms_logs (user_id, phone, message, status, provider, provider_response) VALUES ($1, $2, $3, $4, $5, $6)',
        [userId, phone, message, status, provider, providerResponse]
      );
    } catch (error) {
      console.error('Failed to log SMS:', error.message);
    }
  }

  /**
   * Get SMS templates
   */
  static getTemplates() {
    return {
      payment_success: {
        en: 'Payment of ₹{amount} to {merchant_name} successful. Txn: {txn_id}',
        hi: '₹{amount} का भुगतान {merchant_name} को सफल। लेनदेन: {txn_id}'
      },
      payment_failed: {
        en: 'Payment of ₹{amount} to {merchant_name} failed. Txn: {txn_id}',
        hi: '₹{amount} का भुगतान {merchant_name} को विफल। लेनदेन: {txn_id}'
      }
    };
  }
}

module.exports = new SMSService();
