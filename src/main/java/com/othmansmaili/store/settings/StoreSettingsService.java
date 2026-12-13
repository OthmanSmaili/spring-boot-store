package com.othmansmaili.store.settings;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class StoreSettingsService {
    // Single-row table; V6 migration seeds the defaults.
    private static final long SETTINGS_ID = 1L;
    private final StoreSettingsRepository repository;
    private final StoreSettingsMapper mapper;

    public StoreSettingsDto getSettings() {
        return mapper.toDto(load());
    }

    @Transactional
    public StoreSettingsDto updateSettings(StoreSettingsDto dto) {
        var settings = load();
        mapper.update(dto, settings);
        return mapper.toDto(repository.save(settings));
    }

    private StoreSettings load() {
        return repository.findById(SETTINGS_ID).orElseGet(() -> {
            var settings = new StoreSettings();
            settings.setId(SETTINGS_ID);
            return settings;
        });
    }
}
