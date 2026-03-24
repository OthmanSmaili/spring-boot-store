package com.othmansmaili.store.settings;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@AllArgsConstructor
public class StoreSettingsService {
    private static final long SETTINGS_ID = 1L;
    private final StoreSettingsRepository repository;

    public StoreSettingsDto getSettings() {
        var settings = repository.findById(SETTINGS_ID).orElseGet(this::createDefaults);
        return toDto(settings);
    }

    public StoreSettingsDto updateSettings(StoreSettingsDto dto) {
        var settings = repository.findById(SETTINGS_ID).orElseGet(this::createDefaults);
        applyPatch(settings, dto);
        repository.save(settings);
        return toDto(settings);
    }

    private StoreSettings createDefaults() {
        var defaults = StoreSettings.builder()
                .id(SETTINGS_ID)
                .storeName("My Store")
                .tagline("Quality products, delivered to your door")
                .primaryColor("#2563eb")
                .secondaryColor("#64748b")
                .accentColor("#f59e0b")
                .backgroundColor("#ffffff")
                .textColor("#1e293b")
                .fontFamily("Inter")
                .heroTitle("Welcome to My Store")
                .heroSubtitle("Discover our curated selection of quality products")
                .currency("USD")
                .currencySymbol("$")
                .footerText("© 2025 My Store. All rights reserved.")
                .build();
        return repository.save(defaults);
    }

    private void applyPatch(StoreSettings settings, StoreSettingsDto dto) {
        if (dto.getStoreName() != null) settings.setStoreName(dto.getStoreName());
        if (dto.getTagline() != null) settings.setTagline(dto.getTagline());
        if (dto.getLogoUrl() != null) settings.setLogoUrl(dto.getLogoUrl());
        if (dto.getFaviconUrl() != null) settings.setFaviconUrl(dto.getFaviconUrl());
        if (dto.getPrimaryColor() != null) settings.setPrimaryColor(dto.getPrimaryColor());
        if (dto.getSecondaryColor() != null) settings.setSecondaryColor(dto.getSecondaryColor());
        if (dto.getAccentColor() != null) settings.setAccentColor(dto.getAccentColor());
        if (dto.getBackgroundColor() != null) settings.setBackgroundColor(dto.getBackgroundColor());
        if (dto.getTextColor() != null) settings.setTextColor(dto.getTextColor());
        if (dto.getFontFamily() != null) settings.setFontFamily(dto.getFontFamily());
        if (dto.getHeroTitle() != null) settings.setHeroTitle(dto.getHeroTitle());
        if (dto.getHeroSubtitle() != null) settings.setHeroSubtitle(dto.getHeroSubtitle());
        if (dto.getHeroImageUrl() != null) settings.setHeroImageUrl(dto.getHeroImageUrl());
        if (dto.getAboutText() != null) settings.setAboutText(dto.getAboutText());
        if (dto.getFooterText() != null) settings.setFooterText(dto.getFooterText());
        if (dto.getContactEmail() != null) settings.setContactEmail(dto.getContactEmail());
        if (dto.getContactPhone() != null) settings.setContactPhone(dto.getContactPhone());
        if (dto.getInstagramUrl() != null) settings.setInstagramUrl(dto.getInstagramUrl());
        if (dto.getTwitterUrl() != null) settings.setTwitterUrl(dto.getTwitterUrl());
        if (dto.getFacebookUrl() != null) settings.setFacebookUrl(dto.getFacebookUrl());
        if (dto.getCurrency() != null) settings.setCurrency(dto.getCurrency());
        if (dto.getCurrencySymbol() != null) settings.setCurrencySymbol(dto.getCurrencySymbol());
    }

    private StoreSettingsDto toDto(StoreSettings s) {
        var dto = new StoreSettingsDto();
        dto.setStoreName(s.getStoreName());
        dto.setTagline(s.getTagline());
        dto.setLogoUrl(s.getLogoUrl());
        dto.setFaviconUrl(s.getFaviconUrl());
        dto.setPrimaryColor(s.getPrimaryColor());
        dto.setSecondaryColor(s.getSecondaryColor());
        dto.setAccentColor(s.getAccentColor());
        dto.setBackgroundColor(s.getBackgroundColor());
        dto.setTextColor(s.getTextColor());
        dto.setFontFamily(s.getFontFamily());
        dto.setHeroTitle(s.getHeroTitle());
        dto.setHeroSubtitle(s.getHeroSubtitle());
        dto.setHeroImageUrl(s.getHeroImageUrl());
        dto.setAboutText(s.getAboutText());
        dto.setFooterText(s.getFooterText());
        dto.setContactEmail(s.getContactEmail());
        dto.setContactPhone(s.getContactPhone());
        dto.setInstagramUrl(s.getInstagramUrl());
        dto.setTwitterUrl(s.getTwitterUrl());
        dto.setFacebookUrl(s.getFacebookUrl());
        dto.setCurrency(s.getCurrency());
        dto.setCurrencySymbol(s.getCurrencySymbol());
        return dto;
    }
}
