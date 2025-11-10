package com.paydemo.sandbox.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.paydemo.sandbox.databinding.ItemTransactionBinding
import com.paydemo.sandbox.data.model.Transaction
import java.text.SimpleDateFormat
import java.util.*

class TransactionAdapter : ListAdapter<Transaction, TransactionAdapter.TransactionViewHolder>(TransactionDiffCallback()) {
    
    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TransactionViewHolder {
        val binding = ItemTransactionBinding.inflate(
            LayoutInflater.from(parent.context),
            parent,
            false
        )
        return TransactionViewHolder(binding)
    }
    
    override fun onBindViewHolder(holder: TransactionViewHolder, position: Int) {
        holder.bind(getItem(position))
    }
    
    class TransactionViewHolder(
        private val binding: ItemTransactionBinding
    ) : RecyclerView.ViewHolder(binding.root) {
        
        fun bind(transaction: Transaction) {
            binding.tvMerchantName.text = transaction.merchantName
            binding.tvAmount.text = "₹${transaction.amount}"
            binding.tvTransactionId.text = transaction.txnId
            binding.tvStatus.text = transaction.status.uppercase()
            
            // Format date
            try {
                val inputFormat = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.getDefault())
                val outputFormat = SimpleDateFormat("dd MMM yyyy, hh:mm a", Locale.getDefault())
                val date = inputFormat.parse(transaction.createdAt)
                binding.tvDate.text = date?.let { outputFormat.format(it) } ?: transaction.createdAt
            } catch (e: Exception) {
                binding.tvDate.text = transaction.createdAt
            }
            
            // Set status color
            when (transaction.status.lowercase()) {
                "success" -> {
                    binding.tvStatus.setTextColor(
                        binding.root.context.getColor(android.R.color.holo_green_dark)
                    )
                }
                "failed" -> {
                    binding.tvStatus.setTextColor(
                        binding.root.context.getColor(android.R.color.holo_red_dark)
                    )
                }
                else -> {
                    binding.tvStatus.setTextColor(
                        binding.root.context.getColor(android.R.color.holo_orange_dark)
                    )
                }
            }
        }
    }
    
    class TransactionDiffCallback : DiffUtil.ItemCallback<Transaction>() {
        override fun areItemsTheSame(oldItem: Transaction, newItem: Transaction): Boolean {
            return oldItem.txnId == newItem.txnId
        }
        
        override fun areContentsTheSame(oldItem: Transaction, newItem: Transaction): Boolean {
            return oldItem == newItem
        }
    }
}
