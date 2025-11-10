package com.paydemo.sandbox.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.paydemo.sandbox.data.api.RetrofitClient
import com.paydemo.sandbox.data.model.Transaction
import kotlinx.coroutines.launch

class TransactionViewModel : ViewModel() {
    
    private val _transactions = MutableLiveData<List<Transaction>>()
    val transactions: LiveData<List<Transaction>> = _transactions
    
    private val _loading = MutableLiveData<Boolean>()
    val loading: LiveData<Boolean> = _loading
    
    private val _error = MutableLiveData<String?>()
    val error: LiveData<String?> = _error
    
    fun loadTransactions(userId: Int) {
        viewModelScope.launch {
            try {
                _loading.value = true
                _error.value = null
                
                val response = RetrofitClient.apiService.getUserTransactions(userId)
                
                if (response.isSuccessful && response.body() != null) {
                    _transactions.value = response.body()!!.transactions
                } else {
                    _error.value = "Failed to load transactions: ${response.code()}"
                    _transactions.value = emptyList()
                }
                
            } catch (e: Exception) {
                _error.value = "Error: ${e.message}"
                _transactions.value = emptyList()
            } finally {
                _loading.value = false
            }
        }
    }
}
