package com.spendwise.service;

import com.spendwise.entity.Transaction;
import com.spendwise.entity.User;
import com.spendwise.repository.TransactionRepository;
import com.spendwise.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public TransactionService(
            TransactionRepository transactionRepository,
            UserRepository userRepository) {
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public Transaction addTransaction(Transaction transaction, String email) {
        User user = getUser(email);
        transaction.setUser(user);
        return transactionRepository.save(transaction);
    }

    public List<Transaction> getAllTransactions(String email) {
        User user = getUser(email);
        return transactionRepository.findByUser(user);
    }

    public void deleteTransaction(Long id, String email) {
        User user = getUser(email);

        Transaction transaction = transactionRepository.findByUser(user)
                .stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        transactionRepository.delete(transaction);
    }

    public Transaction updateTransaction(
            Long id, Transaction updatedTransaction, String email) {

        User user = getUser(email);

        Transaction existingTransaction = transactionRepository.findByUser(user)
                .stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Transaction not found"));

        existingTransaction.setTitle(updatedTransaction.getTitle());
        existingTransaction.setCategory(updatedTransaction.getCategory());
        existingTransaction.setAmount(updatedTransaction.getAmount());
        existingTransaction.setType(updatedTransaction.getType());
        existingTransaction.setDate(updatedTransaction.getDate());

        return transactionRepository.save(existingTransaction);
    }
}