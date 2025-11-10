const twilio = require('twilio');
const config = require('../config');
const db = require('../database/db');

/**
 * SMS Service for PayDemo-Sandbox
 * IMPORTANT: Uses Twilio sandbox mode - NO REAL SMS in production
 */
class SMSService {
  constructor() {
    this.enabled = config.sms.enabled;
    
    if (this.enabled && config.sms.twilio.accountSid && config.sms.twilio.authToken) {
      this.client = twilio(
        config.sms.twilio.accountSid,
        config.sms.twilio.authToken
      );
      console.log('📱 SMS Service initialized (Twilio Sandbox)');
    } else {
      console.log('📱 SMS Service disabled (set SMS_ENABLED=true to enable)');
    }
  }

  /**
   * Send payment confirmation SMS
   * @param {Object} params - SMS parameters
   * @param {string} params.userId - User UUID
   * @param {string} params.phone - Phone number
   * @param {number} params.amount - Payment amount
   * @param {string} params.merchantName - Merchant name
   * @param {string} params.txnId - Transaction ID
   * @param {boolean} params.hasConsent - User SMS consent
   * @returns {Promise<Object>} SMS result
   */
  async sendPaymentConfirmation({ userId, phone, amount, merchantName, txnId, hasConsent }) {
    // Check consent first
    if (!hasConsent) {
      console.log(`📱 SMS skipped for ${phone} - no consent`);
      await this.logSMS(userId, phone, '', 'skipped', { reason: 'no_consent' });
      return { status: 'skipped', reason: 'no_consent' };
    }

    // Format message with DEMO indicator
    const message = `[Demo] Payment of ₹${amount.toFixed(2)} to ${merchantName} successful. Txn: ${txnId} — This is a sandbox message from PayDemo-Sandbox.`;

    return await this.sendSMS(userId, phone, message);
  }

  /**
   * Send SMS (internal method)
   * @param {string} userId - User UUID
   * @param {string} phone - Phone number
   * @param {string} message - SMS message
   * @returns {Promise<Object>} SMS result
   */
  async sendSMS(userId, phone, message) {
    if (!this.enabled || !this.client) {
      console.log(`📱 SMS disabled - would send to ${phone}: ${message}`);
      await this.logSMS(userId, phone, message, 'skipped', { reason: 'service_disabled' });
      return { status: 'skipped', reason: 'service_disabled' };
    }

    try {
      const result = await this.client.messages.create({
        body: message,
        from: config.sms.twilio.phoneNumber,
        to: phone,
      });

      console.log(`📱 SMS sent to ${phone} - SID: ${result.sid}`);
      await this.logSMS(userId, phone, message, 'sent', { sid: result.sid, status: result.status });
      
      return { status: 'sent', sid: result.sid };
    } catch (error) {
      console.error(`📱 SMS failed for ${phone}:`, error.message);
      await this.logSMS(userId, phone, message, 'failed', { error: error.message });
      
      return { status: 'failed', error: error.message };
    }
  }

  /**
   * Log SMS to database
   * @param {string} userId - User UUID
   * @param {string} phone - Phone number
   * @param {string} message - SMS message
   * @param {string} status - SMS status
   * @param {Object} providerResponse - Provider response
   */
  async logSMS(userId, phone, message, status, providerResponse = {}) {
    try {
      await db.query(
        `INSERT INTO sms_logs (user_id, phone, message, status, provider, provider_response) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [userId, phone, message, status, 'twilio', JSON.stringify(providerResponse)]
      );
    } catch (error) {
      console.error('Failed to log SMS:', error.message);
    }
  }

  /**
   * Get SMS logs for a user
   * @param {string} userId - User UUID
   * @param {number} limit - Number of logs to retrieve
   * @returns {Promise<Array>} SMS logs
   */
  async getUserSMSLogs(userId, limit = 10) {
    try {
      const result = await db.query(
        `SELECT id, phone, message, status, sent_at 
         FROM sms_logs 
         WHERE user_id = $1 
         ORDER BY sent_at DESC 
         LIMIT $2`,
        [userId, limit]
      );
      return result.rows;
    } catch (error) {
      console.error('Failed to get SMS logs:', error.message);
      return [];
    }
  }
}

// Export singleton instance
const smsService = new SMSService();
module.exports = smsService;
