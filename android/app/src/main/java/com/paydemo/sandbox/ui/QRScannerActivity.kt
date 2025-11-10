package com.paydemo.sandbox.ui

import android.content.Intent
import android.os.Bundle
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.gson.Gson
import com.google.zxing.ResultPoint
import com.journeyapps.barcodescanner.BarcodeCallback
import com.journeyapps.barcodescanner.BarcodeResult
import com.paydemo.sandbox.data.model.QRPayload
import com.paydemo.sandbox.databinding.ActivityQrScannerBinding

class QRScannerActivity : AppCompatActivity() {
    
    private lateinit var binding: ActivityQrScannerBinding
    private var isScanning = true
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityQrScannerBinding.inflate(layoutInflater)
        setContentView(binding.root)
        
        setupScanner()
        setupClickListeners()
    }
    
    private fun setupScanner() {
        binding.barcodeScanner.decodeContinuous(object : BarcodeCallback {
            override fun barcodeResult(result: BarcodeResult?) {
                if (!isScanning) return
                
                result?.text?.let { qrData ->
                    isScanning = false
                    handleQRCode(qrData)
                }
            }
            
            override fun possibleResultPoints(resultPoints: MutableList<ResultPoint>?) {
                // Optional: handle result points for visual feedback
            }
        })
    }
    
    private fun setupClickListeners() {
        binding.btnClose.setOnClickListener {
            finish()
        }
        
        binding.btnFlash.setOnClickListener {
            binding.barcodeScanner.setTorch(!binding.barcodeScanner.isTorchOn)
        }
    }
    
    private fun handleQRCode(qrData: String) {
        try {
            val payload = Gson().fromJson(qrData, QRPayload::class.java)
            
            // Validate QR payload
            if (payload.type != "payment_demo") {
                showError("Invalid QR code type. This is a demo payment app.")
                return
            }
            
            if (payload.merchantId.isBlank()) {
                showError("Invalid merchant ID in QR code")
                return
            }
            
            // Navigate to merchant details
            val intent = Intent(this, MerchantDetailsActivity::class.java)
            intent.putExtra("merchant_id", payload.merchantId)
            startActivity(intent)
            finish()
            
        } catch (e: Exception) {
            showError("Invalid QR code format: ${e.message}")
        }
    }
    
    private fun showError(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
        isScanning = true
    }
    
    override fun onResume() {
        super.onResume()
        binding.barcodeScanner.resume()
        isScanning = true
    }
    
    override fun onPause() {
        super.onPause()
        binding.barcodeScanner.pause()
    }
}
