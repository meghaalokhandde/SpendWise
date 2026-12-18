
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
            @RequestBody Map<String, Object> data,
            Principal principal) {

        return settingsService.updateProfile(principal.getName(), data);
    }

    @PutMapping("/preferences")
    public Map<String, Object> updatePreferences(
            @RequestBody Map<String, Object> data,
            Principal principal) {

        return settingsService.updatePreferences(principal.getName(), data);
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(
            @RequestBody Map<String, String> data,
            Principal principal) {

        String message = settingsService.changePassword(
                principal.getName(), data);

        return Map.of("message", message);
    }
}