package com.paydemo.sandbox.viewmodel

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.viewModelScope
import com.paydemo.sandbox.data.api.RetrofitClient
import com.paydemo.sandbox.data.local.AppDatabase
import com.paydemo.sandbox.data.local.LocalTransaction
import com.paydemo.sandbox.data.model.PaymentRequest
import com.paydemo.sandbox.data.model.PaymentResponse
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

class PaymentViewModel(application: Application) : AndroidViewModel(application) {
    
    private val database = AppDatabase.getDatabase(application)
    private val transactionDao = database.transactionDao()
    
    private val _paymentResult = MutableLiveData<PaymentResponse?>()
    val paymentResult: LiveData<PaymentResponse?> = _paymentResult
    
    private val _loading = MutableLiveData<Boolean>()
    val loading: LiveData<Boolean> = _loading
    
    private val _error = MutableLiveData<String?>()
    val error: LiveData<String?> = _error
    
    fun createPayment(amount: Double, merchantId: String, userId: Int, paymentMode: String) {
        viewModelScope.launch {
            try {
                _loading.value = true
                _error.value = null
                
                val request = PaymentRequest(
                    amount = amount,
                    merchantId = merchantId,
                    userId = userId,
                    paymentMode = paymentMode
                )
                
                val response = RetrofitClient.apiService.createPayment(request)
                
                if (response.isSuccessful && response.body() != null) {
                    val body = response.body()!!
                    _paymentResult.value = body
                    
                    // Save to local database
                    saveTransactionLocally(body)
                } else {
                    _error.value = "Payment failed: ${response.code()}"
                }
                
            } catch (e: Exception) {
                _error.value = "Error: ${e.message}"
            } finally {
                _loading.value = false
            }
        }
    }
    
    private suspend fun saveTransactionLocally(response: PaymentResponse) {
        try {
            val transaction = response.transaction
            val dateFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
            
            val localTransaction = LocalTransaction(
                txnId = transaction.txnId,
                amount = transaction.amount,
                merchantId = transaction.merchantId,
                merchantName = transaction.merchantName,
                status = transaction.status,
                paymentMode = transaction.paymentMode,
                createdAt = dateFormat.parse(transaction.createdAt)?.time ?: System.currentTimeMillis(),
                completedAt = transaction.completedAt?.let { dateFormat.parse(it)?.time }
            )
            
            transactionDao.insertTransaction(localTransaction)
        } catch (e: Exception) {
            // Log error but don't fail the payment
            android.util.Log.e("PaymentViewModel", "Failed to save transaction locally", e)
        }
    }
}
