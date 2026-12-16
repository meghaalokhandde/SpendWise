package com.spendwise.controller;

import com.spendwise.entity.Transaction;
import com.spendwise.service.TransactionService;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "http://localhost:5173")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @GetMapping
    public List<Transaction> getAllTransactions(Principal principal) {
        return transactionService.getAllTransactions(principal.getName());
    }

    @PostMapping
    public Transaction addTransaction(
            @RequestBody Transaction transaction,
            Principal principal) {
        return transactionService.addTransaction(
                transaction, principal.getName());
    }

    @DeleteMapping("/{id}")
    public void deleteTransaction(
            @PathVariable Long id,
            Principal principal) {
        transactionService.deleteTransaction(id, principal.getName());
    }

    @PutMapping("/{id}")
    public Transaction updateTransaction(
            @PathVariable Long id,
            @RequestBody Transaction transaction,
            Principal principal) {
        return transactionService.updateTransaction(
                id, transaction, principal.getName());
    }
}