package com.paydemo.sandbox

import android.app.Application
import android.util.Log

class PayDemoApplication : Application() {
    
    companion object {
        const val TAG = "PayDemoSandbox"
        const val DEMO_MODE = true
        const val SANDBOX_WARNING = "🔶 SANDBOX - NO REAL MONEY 🔶"
    }
    
    override fun onCreate() {
        super.onCreate()
        
        Log.w(TAG, "=".repeat(60))
        Log.w(TAG, "PayDemo-Sandbox Application Started")
        Log.w(TAG, "⚠️ WARNING: This is a SANDBOX environment")
        Log.w(TAG, "⚠️ NO REAL MONEY TRANSACTIONS")
        Log.w(TAG, "⚠️ FOR EDUCATIONAL/TESTING PURPOSES ONLY")
        Log.w(TAG, "=".repeat(60))
    }
}
