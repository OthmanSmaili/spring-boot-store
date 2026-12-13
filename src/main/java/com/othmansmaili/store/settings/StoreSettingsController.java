package com.othmansmaili.store.settings;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;

@AllArgsConstructor
@RestController
@Tag(name = "Store Settings")
public class StoreSettingsController {
    private final StoreSettingsService service;

    @GetMapping("/settings")
    public StoreSettingsDto getSettings() {
        return service.getSettings();
    }

    @PatchMapping("/admin/settings")
    public StoreSettingsDto updateSettings(@Valid @RequestBody StoreSettingsDto dto) {
        return service.updateSettings(dto);
    }
}
