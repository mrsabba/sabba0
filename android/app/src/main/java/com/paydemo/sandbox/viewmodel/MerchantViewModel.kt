package com.paydemo.sandbox.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.paydemo.sandbox.data.api.RetrofitClient
import com.paydemo.sandbox.data.model.Merchant
import com.paydemo.sandbox.data.model.SimilarName
import kotlinx.coroutines.launch

class MerchantViewModel : ViewModel() {
    
    private val _merchant = MutableLiveData<Merchant?>()
    val merchant: LiveData<Merchant?> = _merchant
    
    private val _similarNames = MutableLiveData<List<SimilarName>?>()
    val similarNames: LiveData<List<SimilarName>?> = _similarNames
    
    private val _loading = MutableLiveData<Boolean>()
    val loading: LiveData<Boolean> = _loading
    
    private val _error = MutableLiveData<String?>()
    val error: LiveData<String?> = _error
    
    fun loadMerchant(merchantId: String) {
        viewModelScope.launch {
            try {
                _loading.value = true
                _error.value = null
                
                val response = RetrofitClient.apiService.getMerchant(merchantId)
                
                if (response.isSuccessful && response.body() != null) {
                    val body = response.body()!!
                    _merchant.value = body.merchant
                    _similarNames.value = body.similarNames
                } else {
                    _error.value = "Failed to load merchant: ${response.code()}"
                }
                
            } catch (e: Exception) {
                _error.value = "Error: ${e.message}"
            } finally {
                _loading.value = false
            }
        }
    }
}
