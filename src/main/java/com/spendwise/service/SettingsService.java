package com.spendwise.service;

import com.spendwise.entity.User;
import com.spendwise.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@Service
public class SettingsService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public SettingsService(UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public Map<String, Object> getSettings(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Map<String, Object> settings = new HashMap<>();

        settings.put("name", user.getName() == null ? "" : user.getName());
        settings.put("email", user.getEmail());
        settings.put("currency", user.getCurrency() == null ? "INR" : user.getCurrency());
        settings.put("theme", user.getTheme() == null ? "light" : user.getTheme());
        settings.put("emailNotifications", user.isEmailNotifications());
        settings.put("budgetAlerts", user.isBudgetAlerts());

        return settings;
    }

    public Map<String, Object> updateProfile(
            String email, Map<String, String> request) {

        User user = getUser(email);

        String name = request.get("name");

        if (name == null || name.trim().isEmpty()) {
            throw new RuntimeException("Name cannot be empty");
        }

        user.setName(name.trim());
        userRepository.save(user);

        return getSettings(email);
    }

    public Map<String, Object> updatePreferences(
            String email, Map<String, Object> request) {

        User user = getUser(email);

        String currency = (String) request.get("currency");
        String theme = (String) request.get("theme");

        if (currency != null) {
            if (!Set.of("INR", "USD", "EUR", "GBP").contains(currency)) {
                throw new RuntimeException("Invalid currency");
            }
            user.setCurrency(currency);
        }

        if (theme != null) {
            if (!Set.of("light", "dark").contains(theme)) {
                throw new RuntimeException("Invalid theme");
            }
            user.setTheme(theme);
        }

        if (request.containsKey("emailNotifications")) {
            Object value = request.get("emailNotifications");
            if (!(value instanceof Boolean)) {
                throw new RuntimeException("Invalid email notification setting");
            }
            user.setEmailNotifications((Boolean) value);
        }

        if (request.containsKey("budgetAlerts")) {
            Object value = request.get("budgetAlerts");
            if (!(value instanceof Boolean)) {
                throw new RuntimeException("Invalid budget alert setting");
            }
            user.setBudgetAlerts((Boolean) value);
        }

        userRepository.save(user);
        return getSettings(email);
    }

    public void changePassword(
            String email, Map<String, String> request) {

        User user = getUser(email);

        String currentPassword = request.get("currentPassword");
        String newPassword = request.get("newPassword");
        String confirmPassword = request.get("confirmPassword");

        if (currentPassword == null || newPassword == null
                || confirmPassword == null) {
            throw new RuntimeException("All password fields are required");
        }

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (newPassword.length() < 8) {
            throw new RuntimeException("New password must be at least 8 characters");
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new RuntimeException("New passwords do not match");
        }

        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new RuntimeException("New password must be different");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }
}