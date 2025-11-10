package com.paydemo.sandbox.data.model

import com.google.gson.annotations.SerializedName

// Merchant Models
data class Merchant(
    @SerializedName("merchant_id") val merchantId: String,
    @SerializedName("name") val name: String,
    @SerializedName("upi_id") val upiId: String?,
    @SerializedName("logo_url") val logoUrl: String?,
    @SerializedName("verified") val verified: Boolean,
    @SerializedName("created_at") val createdAt: String?
)

data class SimilarName(
    @SerializedName("name") val name: String,
    @SerializedName("similarity") val similarity: Double,
    @SerializedName("warning") val warning: String
)

data class MerchantResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("sandbox_warning") val sandboxWarning: String?,
    @SerializedName("merchant") val merchant: Merchant,
    @SerializedName("similar_names") val similarNames: List<SimilarName>?
)

data class MerchantListResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("merchants") val merchants: List<Merchant>,
    @SerializedName("count") val count: Int
)

// Payment Models
data class PaymentRequest(
    @SerializedName("amount") val amount: Double,
    @SerializedName("merchant_id") val merchantId: String,
    @SerializedName("user_id") val userId: Int,
    @SerializedName("payment_mode") val paymentMode: String = "sandbox_simulated"
)

data class Transaction(
    @SerializedName("txn_id") val txnId: String,
    @SerializedName("amount") val amount: Double,
    @SerializedName("merchant_id") val merchantId: String,
    @SerializedName("merchant_name") val merchantName: String,
    @SerializedName("status") val status: String,
    @SerializedName("payment_mode") val paymentMode: String,
    @SerializedName("created_at") val createdAt: String,
    @SerializedName("completed_at") val completedAt: String?
)

data class PaymentResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("sandbox_warning") val sandboxWarning: String?,
    @SerializedName("transaction") val transaction: Transaction,
    @SerializedName("message") val message: String?
)

data class PaymentStatusResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("transaction") val transaction: Transaction
)

data class TransactionHistoryResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("transactions") val transactions: List<Transaction>,
    @SerializedName("count") val count: Int
)

// User Models
data class User(
    @SerializedName("id") val id: Int,
    @SerializedName("phone") val phone: String,
    @SerializedName("name") val name: String,
    @SerializedName("consent_sms") val consentSms: Boolean,
    @SerializedName("consent_date") val consentDate: String?,
    @SerializedName("created_at") val createdAt: String?
)

data class UserResponse(
    @SerializedName("success") val success: Boolean,
    @SerializedName("demo_mode") val demoMode: Boolean,
    @SerializedName("user") val user: User,
    @SerializedName("message") val message: String?
)

data class UserRegistrationRequest(
    @SerializedName("phone") val phone: String,
    @SerializedName("name") val name: String,
    @SerializedName("consent_sms") val consentSms: Boolean
)

data class ConsentRequest(
    @SerializedName("user_id") val userId: Int,
    @SerializedName("consent_sms") val consentSms: Boolean
)

// QR Code Payload
data class QRPayload(
    @SerializedName("merchant_id") val merchantId: String,
    @SerializedName("version") val version: Int = 1,
    @SerializedName("type") val type: String = "payment_demo"
)
