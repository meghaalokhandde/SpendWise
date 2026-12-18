package com.spendwise.service;

import com.spendwise.entity.SavingsGoal;
import com.spendwise.entity.User;
import com.spendwise.repository.SavingsRepository;
import com.spendwise.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SavingsService {

    private final SavingsRepository savingsRepository;
    private final UserRepository userRepository;

    public SavingsService(
            SavingsRepository savingsRepository,
            UserRepository userRepository) {
        this.savingsRepository = savingsRepository;
        this.userRepository = userRepository;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<SavingsGoal> getGoals(String email) {
        User user = getUser(email);
        return savingsRepository.findByUser(user);
    }

    public SavingsGoal createGoal(SavingsGoal goal, String email) {
        User user = getUser(email);

        if (goal.getName() == null || goal.getName().isBlank()
                || goal.getTarget() == null || goal.getTarget() <= 0) {
            throw new IllegalArgumentException("Please enter valid goal details.");
        }

        double saved = goal.getSaved() == null ? 0 : goal.getSaved();

        if (saved < 0 || saved > goal.getTarget()) {
            throw new IllegalArgumentException("Invalid saved amount.");
        }

        SavingsGoal newGoal = new SavingsGoal();
        newGoal.setName(goal.getName().trim());
        newGoal.setTarget(goal.getTarget());
        newGoal.setSaved(saved);
        newGoal.setUser(user);

        return savingsRepository.save(newGoal);
    }

    public SavingsGoal updateGoal(Long id, SavingsGoal updatedGoal, String email) {
        User user = getUser(email);

        SavingsGoal existingGoal = savingsRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        if (updatedGoal.getName() == null || updatedGoal.getName().isBlank()
                || updatedGoal.getTarget() == null
                || updatedGoal.getTarget() <= 0) {
            throw new IllegalArgumentException("Please enter valid goal details.");
        }

        if (updatedGoal.getTarget() < existingGoal.getSaved()) {
            throw new IllegalArgumentException(
                    "Target cannot be less than the amount already saved.");
        }

        existingGoal.setName(updatedGoal.getName().trim());
        existingGoal.setTarget(updatedGoal.getTarget());

        return savingsRepository.save(existingGoal);
    }

    public SavingsGoal addMoney(Long id, Double amount, String email) {
        User user = getUser(email);

        SavingsGoal goal = savingsRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        if (amount == null || !Double.isFinite(amount) || amount <= 0) {
            throw new IllegalArgumentException("Please enter a valid amount.");
        }

        goal.setSaved(goal.getSaved() + amount);

        return savingsRepository.save(goal);
    }

    public void deleteGoal(Long id, String email) {
        User user = getUser(email);

        SavingsGoal goal = savingsRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        savingsRepository.delete(goal);
    }
}