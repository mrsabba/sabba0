package com.paydemo.sandbox.ui

import android.content.Intent
import android.os.Bundle
import android.view.View
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AppCompatActivity
import com.bumptech.glide.Glide
import com.paydemo.sandbox.BuildConfig
import com.paydemo.sandbox.R
import com.paydemo.sandbox.databinding.ActivityMerchantDetailsBinding
import com.paydemo.sandbox.viewmodel.MerchantViewModel

class MerchantDetailsActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityMerchantDetailsBinding
    private val viewModel: MerchantViewModel by viewModels()
    
    private var merchantId: String? = null
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMerchantDetailsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        merchantId = intent.getStringExtra("merchant_id")
        
        if (merchantId == null) {
            Toast.makeText(this, "Invalid merchant ID", Toast.LENGTH_SHORT).show()
            finish()
            return
        }
        
        setupUI()
        setupObservers()
        setupClickListeners()
        
        // Load merchant details
        viewModel.loadMerchant(merchantId!!)
    }
    
    private fun setupUI() {
        binding.sandboxBanner.text = BuildConfig.SANDBOX_WARNING
    }
    
    private fun setupObservers() {
        viewModel.merchant.observe(this) { merchant ->
            merchant?.let {
                binding.tvMerchantName.text = it.name
                binding.tvMerchantId.text = "ID: ${it.merchantId}"
                binding.tvUpiId.text = it.upiId ?: "N/A"
                
                // Load merchant logo
                Glide.with(this)
                    .load(it.logoUrl)
                    .placeholder(R.drawable.ic_merchant_placeholder)
                    .into(binding.ivMerchantLogo)
                
                // Show verification status
                if (it.verified) {
                    binding.verifiedBadge.visibility = View.VISIBLE
                    binding.unverifiedWarning.visibility = View.GONE
                    binding.btnPay.isEnabled = true
                } else {
                    binding.verifiedBadge.visibility = View.GONE
                    binding.unverifiedWarning.visibility = View.VISIBLE
                    binding.unverifiedWarning.text = "⚠️ Not verified — Demo only"
                    binding.btnPay.isEnabled = false
                }
            }
        }
        
        viewModel.similarNames.observe(this) { names ->
            if (!names.isNullOrEmpty()) {
                binding.trainingModeSection.visibility = View.VISIBLE
                val similarText = names.joinToString("\n") { 
                    "• ${it.name} (${(it.similarity * 100).toInt()}% similar) - ${it.warning}"
                }
                binding.tvSimilarNames.text = similarText
            } else {
                binding.trainingModeSection.visibility = View.GONE
            }
        }
        
        viewModel.loading.observe(this) { isLoading ->
            binding.progressBar.visibility = if (isLoading) View.VISIBLE else View.GONE
            binding.contentLayout.visibility = if (isLoading) View.GONE else View.VISIBLE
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
        
        binding.btnPay.setOnClickListener {
            val intent = Intent(this, PaymentActivity::class.java)
            intent.putExtra("merchant_id", merchantId)
            intent.putExtra("merchant_name", binding.tvMerchantName.text.toString())
            startActivity(intent)
        }
    }
}
