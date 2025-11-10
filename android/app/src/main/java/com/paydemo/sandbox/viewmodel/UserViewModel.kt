package com.paydemo.sandbox.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.paydemo.sandbox.data.api.RetrofitClient
import com.paydemo.sandbox.data.model.ConsentRequest
import com.paydemo.sandbox.data.model.User
import kotlinx.coroutines.launch

class UserViewModel : ViewModel() {
    
    private val _user = MutableLiveData<User?>()
    val user: LiveData<User?> = _user
    
    private val _loading = MutableLiveData<Boolean>()
    val loading: LiveData<Boolean> = _loading
    
    private val _error = MutableLiveData<String?>()
    val error: LiveData<String?> = _error
    
    fun loadUser(userId: Int) {
        viewModelScope.launch {
            try {
                _loading.value = true
                _error.value = null
                
                val response = RetrofitClient.apiService.getUser(userId)
                
                if (response.isSuccessful && response.body() != null) {
                    _user.value = response.body()!!.user
                } else {
                    _error.value = "Failed to load user: ${response.code()}"
                }
                
            } catch (e: Exception) {
                _error.value = "Error: ${e.message}"
            } finally {
                _loading.value = false
            }
        }
    }
    
    fun updateConsent(userId: Int, consent: Boolean) {
        viewModelScope.launch {
            try {
                val request = ConsentRequest(userId, consent)
                val response = RetrofitClient.apiService.updateConsent(request)
                
                if (response.isSuccessful && response.body() != null) {
                    _user.value = response.body()!!.user
                } else {
                    _error.value = "Failed to update consent: ${response.code()}"
                }
                
            } catch (e: Exception) {
                _error.value = "Error: ${e.message}"
            }
        }
    }
}
