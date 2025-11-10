package com.paydemo.sandbox.ui

import android.os.Bundle
import android.widget.Toast
import androidx.activity.viewModels
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.paydemo.sandbox.BuildConfig
import com.paydemo.sandbox.databinding.ActivitySettingsBinding
import com.paydemo.sandbox.viewmodel.UserViewModel

class SettingsActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivitySettingsBinding
    private val viewModel: UserViewModel by viewModels()
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySettingsBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        setupUI()
        setupObservers()
        setupClickListeners()
        
        // Load user data for demo user ID 1
        viewModel.loadUser(1)
    }
    
    private fun setupUI() {
        binding.tvAppVersion.text = "Version ${BuildConfig.VERSION_NAME}"
        binding.tvEnvironment.text = "Environment: SANDBOX"
    }
    
    private fun setupObservers() {
        viewModel.user.observe(this) { user ->
            user?.let {
                binding.tvUserName.text = it.name
                binding.tvUserPhone.text = it.phone
                binding.switchSmsConsent.isChecked = it.consentSms
            }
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
        
        binding.switchSmsConsent.setOnCheckedChangeListener { _, isChecked ->
            showConsentDialog(isChecked)
        }
        
        binding.btnAbout.setOnClickListener {
            showAboutDialog()
        }
        
        binding.btnPrivacyPolicy.setOnClickListener {
            showPrivacyPolicyDialog()
        }
    }
    
    private fun showConsentDialog(consent: Boolean) {
        val message = if (consent) {
            "Enable SMS notifications for payment confirmations?\n\n" +
            "You will receive demo SMS messages after successful payments."
        } else {
            "Disable SMS notifications?\n\n" +
            "You will not receive SMS messages for payments."
        }
        
        AlertDialog.Builder(this)
            .setTitle("SMS Consent")
            .setMessage(message)
            .setPositiveButton("Confirm") { _, _ ->
                viewModel.updateConsent(1, consent)
                Toast.makeText(this, "SMS consent updated", Toast.LENGTH_SHORT).show()
            }
            .setNegativeButton("Cancel") { _, _ ->
                binding.switchSmsConsent.isChecked = !consent
            }
            .show()
    }
    
    private fun showAboutDialog() {
        AlertDialog.Builder(this)
            .setTitle("About PayDemo-Sandbox")
            .setMessage(
                "PayDemo-Sandbox v${BuildConfig.VERSION_NAME}\n\n" +
                "⚠️ EDUCATIONAL/TESTING PURPOSES ONLY\n\n" +
                "This is a safe, non-malicious demo application for learning payment flows. " +
                "NO REAL MONEY TRANSACTIONS are processed.\n\n" +
                "All merchants are clearly marked with (Demo) suffix.\n\n" +
                "This app demonstrates:\n" +
                "• QR code scanning\n" +
                "• Merchant verification\n" +
                "• Simulated payments\n" +
                "• SMS consent management\n" +
                "• Transaction history"
            )
            .setPositiveButton("OK", null)
            .show()
    }
    
    private fun showPrivacyPolicyDialog() {
        AlertDialog.Builder(this)
            .setTitle("Privacy Policy")
            .setMessage(
                "PayDemo-Sandbox Privacy Policy\n\n" +
                "1. This is a DEMO application only\n" +
                "2. No real payment data is collected\n" +
                "3. No banking credentials are stored\n" +
                "4. SMS notifications require explicit consent\n" +
                "5. All data is stored locally on device\n" +
                "6. No data is shared with third parties\n" +
                "7. Transaction history is for demo purposes only\n\n" +
                "For educational use only. Do not use for real transactions."
            )
            .setPositiveButton("OK", null)
            .show()
    }
}
