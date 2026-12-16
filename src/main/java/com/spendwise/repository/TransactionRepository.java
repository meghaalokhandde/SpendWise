package com.spendwise.repository;

import com.spendwise.entity.Transaction;
import com.spendwise.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByUser(User user);
}