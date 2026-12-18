
package com.spendwise.service;

import com.spendwise.entity.User;
import com.spendwise.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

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
        User user = getUser(email);

        return Map.of(
                "name", user.getName() == null ? "" : user.getName(),
                "email", user.getEmail(),
                "currency", user.getCurrency(),
                "theme", user.getTheme(),
                "emailNotifications", user.isEmailNotifications(),
                "budgetAlerts", user.isBudgetAlerts()
        );
    }

    public Map<String, Object> updateProfile(
            String email, Map<String, Object> data) {

        User user = getUser(email);

        String name = String.valueOf(data.getOrDefault("name", "")).trim();

        if (name.isBlank()) {
            throw new IllegalArgumentException("Name cannot be empty");
        }

        user.setName(name);
        userRepository.save(user);

        return getSettings(email);
    }

    public Map<String, Object> updatePreferences(
            String email, Map<String, Object> data) {

        User user = getUser(email);

        if (data.containsKey("currency")) {
            String currency = String.valueOf(data.get("currency"));

            if (!Set.of("INR", "USD", "EUR", "GBP").contains(currency)) {
                throw new IllegalArgumentException("Invalid currency");
            }

            user.setCurrency(currency);
        }

        if (data.containsKey("theme")) {
            String theme = String.valueOf(data.get("theme")).toLowerCase();

            if (!Set.of("light", "dark").contains(theme)) {
                throw new IllegalArgumentException("Invalid theme");
            }

            user.setTheme(theme);
        }

        if (data.containsKey("emailNotifications")) {
            Object value = data.get("emailNotifications");

            if (!(value instanceof Boolean)) {
                throw new IllegalArgumentException("Invalid email notification value");
            }

            user.setEmailNotifications((Boolean) value);
        }

        if (data.containsKey("budgetAlerts")) {
            Object value = data.get("budgetAlerts");

            if (!(value instanceof Boolean)) {
                throw new IllegalArgumentException("Invalid budget alert value");
            }

            user.setBudgetAlerts((Boolean) value);
        }

        userRepository.save(user);

        return getSettings(email);
    }

    public String changePassword(
            String email, Map<String, String> data) {

        User user = getUser(email);

        String currentPassword = data.get("currentPassword");
        String newPassword = data.get("newPassword");
        String confirmPassword = data.get("confirmPassword");

        if (currentPassword == null || newPassword == null ||
                confirmPassword == null) {
            throw new IllegalArgumentException("All password fields are required");
        }

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        if (newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "New password must contain at least 8 characters");
        }

        if (!newPassword.equals(confirmPassword)) {
            throw new IllegalArgumentException("New passwords do not match");
        }

        if (passwordEncoder.matches(newPassword, user.getPassword())) {
            throw new IllegalArgumentException(
                    "New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        return "Password changed successfully";
    }
}