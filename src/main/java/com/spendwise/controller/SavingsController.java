package com.spendwise.controller;

import com.spendwise.entity.SavingsGoal;
import com.spendwise.service.SavingsService;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/savings")
@CrossOrigin(origins = "http://localhost:5173")
public class SavingsController {

    private final SavingsService savingsService;

    public SavingsController(SavingsService savingsService) {
        this.savingsService = savingsService;
    }

    @GetMapping
    public List<SavingsGoal> getGoals(Principal principal) {
        return savingsService.getGoals(principal.getName());
    }

    @PostMapping
    public SavingsGoal createGoal(
            @RequestBody SavingsGoal goal,
            Principal principal) {
        return savingsService.createGoal(goal, principal.getName());
    }

    @PutMapping("/{id}")
    public SavingsGoal updateGoal(
            @PathVariable Long id,
            @RequestBody SavingsGoal goal,
            Principal principal) {
        return savingsService.updateGoal(id, goal, principal.getName());
    }

    @PostMapping("/{id}/add-money")
    public SavingsGoal addMoney(
            @PathVariable Long id,
            @RequestParam Double amount,
            Principal principal) {
        return savingsService.addMoney(id, amount, principal.getName());
    }

    @DeleteMapping("/{id}")
    public void deleteGoal(
            @PathVariable Long id,
            Principal principal) {
        savingsService.deleteGoal(id, principal.getName());
    }
}