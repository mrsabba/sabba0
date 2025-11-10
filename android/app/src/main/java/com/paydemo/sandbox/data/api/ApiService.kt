package com.paydemo.sandbox.data.api

import com.paydemo.sandbox.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    
    @GET("merchants/{merchant_id}")
    suspend fun getMerchant(
        @Path("merchant_id") merchantId: String
    ): Response<MerchantResponse>
    
    @GET("merchants")
    suspend fun getAllMerchants(): Response<MerchantListResponse>
    
    @POST("payments/create")
    suspend fun createPayment(
        @Body request: PaymentRequest
    ): Response<PaymentResponse>
    
    @GET("payments/{txn_id}/status")
    suspend fun getPaymentStatus(
        @Path("txn_id") txnId: String
    ): Response<PaymentStatusResponse>
    
    @GET("payments/user/{user_id}")
    suspend fun getUserTransactions(
        @Path("user_id") userId: Int
    ): Response<TransactionHistoryResponse>
    
    @GET("users/{user_id}")
    suspend fun getUser(
        @Path("user_id") userId: Int
    ): Response<UserResponse>
    
    @POST("users/register")
    suspend fun registerUser(
        @Body request: UserRegistrationRequest
    ): Response<UserResponse>
    
    @POST("users/consent")
    suspend fun updateConsent(
        @Body request: ConsentRequest
    ): Response<UserResponse>
}
