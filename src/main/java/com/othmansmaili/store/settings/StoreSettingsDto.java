package com.othmansmaili.store.settings;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

// Null fields are left unchanged on update; empty strings clear optional fields.
@Data
public class StoreSettingsDto {
    private static final String HEX = "^#[0-9a-fA-F]{6}$";
    // Only http(s) links, so stored URLs can't inject javascript: hrefs or break out of CSS url().
    private static final String URL = "^$|^https?://[^\\s\"'()<>]+$";
    private static final String HEX_MSG = "Must be a hex color like #2563eb";
    private static final String URL_MSG = "Must be an http(s) URL";

    @Size(max = 255) private String storeName;
    @Size(max = 255) private String tagline;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String logoUrl;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String faviconUrl;
    @Pattern(regexp = HEX, message = HEX_MSG) private String primaryColor;
    @Pattern(regexp = HEX, message = HEX_MSG) private String secondaryColor;
    @Pattern(regexp = HEX, message = HEX_MSG) private String accentColor;
    @Pattern(regexp = HEX, message = HEX_MSG) private String backgroundColor;
    @Pattern(regexp = HEX, message = HEX_MSG) private String textColor;
    @Pattern(regexp = "^(Inter|Poppins|Lato|Roboto|Playfair Display)$", message = "Unsupported font")
    private String fontFamily;
    @Size(max = 255) private String heroTitle;
    @Size(max = 500) private String heroSubtitle;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String heroImageUrl;
    @Size(max = 5000) private String aboutText;
    @Size(max = 1000) private String footerText;
    @Size(max = 255) @Email private String contactEmail;
    @Size(max = 50) private String contactPhone;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String instagramUrl;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String twitterUrl;
    @Size(max = 512) @Pattern(regexp = URL, message = URL_MSG) private String facebookUrl;
    @Size(max = 10) private String currency;
    @Size(max = 5) private String currencySymbol;
}
