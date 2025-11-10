package com.paydemo.sandbox.ui

import android.content.Intent
import android.os.Bundle
import androidx.appcompat.app.AppCompatActivity
import com.paydemo.sandbox.BuildConfig
import com.paydemo.sandbox.databinding.ActivityPaymentSuccessBinding

class PaymentSuccessActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityPaymentSuccessBinding
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityPaymentSuccessBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        val txnId = intent.getStringExtra("txn_id")
        val amount = intent.getDoubleExtra("amount", 0.0)
        val merchantName = intent.getStringExtra("merchant_name")
        
        setupUI(txnId, amount, merchantName)
        setupClickListeners()
    }
    
    private fun setupUI(txnId: String?, amount: Double, merchantName: String?) {
        binding.sandboxBanner.text = BuildConfig.SANDBOX_WARNING
        binding.tvAmount.text = "₹$amount"
        binding.tvMerchantName.text = merchantName ?: "Unknown Merchant"
        binding.tvTransactionId.text = txnId ?: "N/A"
        binding.tvTimestamp.text = java.text.SimpleDateFormat(
            "dd MMM yyyy, hh:mm a",
            java.util.Locale.getDefault()
        ).format(java.util.Date())
    }
    
    private fun setupClickListeners() {
        binding.btnDone.setOnClickListener {
            // Go back to main activity
            val intent = Intent(this, MainActivity::class.java)
            intent.flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_NEW_TASK
            startActivity(intent)
            finish()
        }
        
        binding.btnViewHistory.setOnClickListener {
            startActivity(Intent(this, TransactionHistoryActivity::class.java))
            finish()
        }
    }
    
    override fun onBackPressed() {
        // Prevent going back to payment screen
        val intent = Intent(this, MainActivity::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_NEW_TASK
        startActivity(intent)
        finish()
    }
}
