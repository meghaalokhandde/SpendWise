package com.spendwise.controller;

import com.spendwise.service.SettingsService;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "http://localhost:5173")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping
    public Map<String, Object> getSettings(Principal principal) {
        return settingsService.getSettings(principal.getName());
    }

    @PutMapping("/profile")
    public Map<String, Object> updateProfile(
            Principal principal,
            @RequestBody Map<String, String> request) {

        return settingsService.updateProfile(principal.getName(), request);
    }

    @PutMapping("/preferences")
    public Map<String, Object> updatePreferences(
            Principal principal,
            @RequestBody Map<String, Object> request) {

        return settingsService.updatePreferences(principal.getName(), request);
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(
            Principal principal,
            @RequestBody Map<String, String> request) {

        settingsService.changePassword(principal.getName(), request);

        return Map.of("message", "Password changed successfully");
    }
}