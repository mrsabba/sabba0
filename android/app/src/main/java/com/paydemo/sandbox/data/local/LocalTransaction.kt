package com.paydemo.sandbox.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "transactions")
data class LocalTransaction(
    @PrimaryKey val txnId: String,
    val amount: Double,
    val merchantId: String,
    val merchantName: String,
    val status: String,
    val paymentMode: String,
    val createdAt: Long,
    val completedAt: Long?
)
