package com.paydemo.sandbox.ui

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.paydemo.sandbox.BuildConfig
import com.paydemo.sandbox.databinding.ActivityPaymentBinding
import com.paydemo.sandbox.viewmodel.PaymentViewModel

class PaymentActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityPaymentBinding
    private val viewModel: PaymentViewModel by viewModels()
    
    private var merchantId: String? = null
    private var merchantName: String? = null
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityPaymentBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        merchantId = intent.getStringExtra("merchant_id")
        merchantName = intent.getStringExtra("merchant_name")
        
        if (merchantId == null || merchantName == null) {
            Toast.makeText(this, "Invalid merchant data", Toast.LENGTH_SHORT).show()
            finish()
            return
        }
        
        setupUI()
        setupObservers()
        setupClickListeners()
    }
    
    private fun setupUI() {
        binding.sandboxBanner.text = BuildConfig.SANDBOX_WARNING
        binding.tvMerchantName.text = merchantName
        binding.tvPaymentMode.text = "Sandbox Simulated"
    }
    
    private fun setupObservers() {
        viewModel.paymentResult.observe(this) { result ->
            result?.let {
                if (it.success) {
                    // Navigate to success screen
                    val intent = Intent(this, PaymentSuccessActivity::class.java)
                    intent.putExtra("txn_id", it.transaction.txnId)
                    intent.putExtra("amount", it.transaction.amount)
                    intent.putExtra("merchant_name", it.transaction.merchantName)
                    startActivity(intent)
                    finish()
                } else {
                    Toast.makeText(this, "Payment failed", Toast.LENGTH_SHORT).show()
                }
            }
        }
        
        viewModel.loading.observe(this) { isLoading ->
            binding.progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE
            binding.btnConfirmPayment.isEnabled = !isLoading
        }
        
        viewModel.error.observe(this) { error ->
            error?.let {
                Toast.makeText(this, it, Toast.LENGTH_LONG).show()
            }
        }
    }
    
    private fun setupClickListeners() {
        binding.btnBack.setOnClickListener {
            finish()
        }
        
        binding.btnConfirmPayment.setOnClickListener {
            val amountText = binding.etAmount.text.toString()
            
            if (amountText.isBlank()) {
                binding.etAmount.error = "Enter amount"
                return@setOnClickListener
            }
            
            val amount = amountText.toDoubleOrNull()
            if (amount == null || amount <= 0) {
                binding.etAmount.error = "Invalid amount"
                return@setOnClickListener
            }
            
            if (amount > 100000) {
                binding.etAmount.error = "Amount exceeds limit (₹1,00,000)"
                return@setOnClickListener
            }
            
            showConfirmationDialog(amount)
        }
        
        binding.rgPaymentMode.setOnCheckedChangeListener { _, checkedId ->
            when (checkedId) {
                binding.rbSandboxSimulated.id -> {
                    binding.tvPaymentMode.text = "Sandbox Simulated"
                    binding.tvPaymentModeDesc.text = "Payment will be simulated instantly"
                }
                binding.rbUpiIntent.id -> {
                    binding.tvPaymentMode.text = "UPI Intent (Demo)"
                    binding.tvPaymentModeDesc.text = "Will launch UPI app in demo mode"
                }
            }
        }
    }
    
    private fun showConfirmationDialog(amount: Double) {
        AlertDialog.Builder(this)
            .setTitle("Confirm Payment")
            .setMessage("Pay ₹$amount to $merchantName?\n\n⚠️ This is a SANDBOX transaction - NO REAL MONEY")
            .setPositiveButton("Confirm") { _, _ ->
                processPayment(amount)
            }
            .setNegativeButton("Cancel", null)
            .show()
    }
    
    private fun processPayment(amount: Double) {
        val paymentMode = if (binding.rbSandboxSimulated.isChecked) {
            "sandbox_simulated"
        } else {
            "upi_intent_demo"
        }
        
        // Using demo user ID 1
        viewModel.createPayment(amount, merchantId!!, 1, paymentMode)
    }
}
