package com.paydemo.sandbox.data.local

import androidx.lifecycle.LiveData
import androidx.room.*

@Dao
interface TransactionDao {
    
    @Query("SELECT * FROM transactions ORDER BY createdAt DESC")
    fun getAllTransactions(): LiveData<List<LocalTransaction>>
    
    @Query("SELECT * FROM transactions WHERE txnId = :txnId")
    suspend fun getTransactionById(txnId: String): LocalTransaction?
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransaction(transaction: LocalTransaction)
    
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransactions(transactions: List<LocalTransaction>)
    
    @Query("DELETE FROM transactions")
    suspend fun deleteAllTransactions()
    
    @Query("SELECT COUNT(*) FROM transactions")
    suspend fun getTransactionCount(): Int
}
