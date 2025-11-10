package com.paydemo.sandbox.ui

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import com.paydemo.sandbox.BuildConfig
import com.paydemo.sandbox.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityMainBinding
    
    private val cameraPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { isGranted ->
        if (isGranted) {
            startQRScanner()
        } else {
            Toast.makeText(this, "Camera permission required for QR scanning", Toast.LENGTH_LONG).show()
        }
    }
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        setupUI()
        setupClickListeners()
    }
    
    private fun setupUI() {
        // Show sandbox warning banner
        binding.sandboxBanner.text = BuildConfig.SANDBOX_WARNING
        binding.tvAppVersion.text = "Version ${BuildConfig.VERSION_NAME}"
    }
    
    private fun setupClickListeners() {
        binding.btnScanQR.setOnClickListener {
            checkCameraPermissionAndScan()
        }
        
        binding.btnTransactionHistory.setOnClickListener {
            startActivity(Intent(this, TransactionHistoryActivity::class.java))
        }
        
        binding.btnSettings.setOnClickListener {
            startActivity(Intent(this, SettingsActivity::class.java))
        }
        
        binding.btnTestMerchants.setOnClickListener {
            // For testing: show list of demo merchants
            showTestMerchants()
        }
    }
    
    private fun checkCameraPermissionAndScan() {
        when {
            ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.CAMERA
            ) == PackageManager.PERMISSION_GRANTED -> {
                startQRScanner()
            }
            else -> {
                cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
            }
        }
    }
    
    private fun startQRScanner() {
        startActivity(Intent(this, QRScannerActivity::class.java))
    }
    
    private fun showTestMerchants() {
        val intent = Intent(this, MerchantDetailsActivity::class.java)
        intent.putExtra("merchant_id", "M001")
        intent.putExtra("test_mode", true)
        startActivity(intent)
    }
}
