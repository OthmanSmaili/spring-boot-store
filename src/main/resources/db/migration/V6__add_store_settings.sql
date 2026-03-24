CREATE TABLE store_settings
(
    id               BIGINT       NOT NULL,
    store_name       VARCHAR(255) NULL,
    tagline          VARCHAR(255) NULL,
    logo_url         VARCHAR(512) NULL,
    favicon_url      VARCHAR(512) NULL,
    primary_color    VARCHAR(7)   NULL,
    secondary_color  VARCHAR(7)   NULL,
    accent_color     VARCHAR(7)   NULL,
    background_color VARCHAR(7)   NULL,
    text_color       VARCHAR(7)   NULL,
    font_family      VARCHAR(100) NULL,
    hero_title       VARCHAR(255) NULL,
    hero_subtitle    VARCHAR(500) NULL,
    hero_image_url   VARCHAR(512) NULL,
    about_text       TEXT         NULL,
    footer_text      TEXT         NULL,
    contact_email    VARCHAR(255) NULL,
    contact_phone    VARCHAR(50)  NULL,
    instagram_url    VARCHAR(512) NULL,
    twitter_url      VARCHAR(512) NULL,
    facebook_url     VARCHAR(512) NULL,
    currency         VARCHAR(10)  NULL,
    currency_symbol  VARCHAR(5)   NULL,
    CONSTRAINT `PRIMARY` PRIMARY KEY (id)
);

INSERT INTO store_settings (id, store_name, tagline, primary_color, secondary_color, accent_color,
                            background_color, text_color, font_family, hero_title, hero_subtitle,
                            currency, currency_symbol, footer_text)
VALUES (1, 'My Store', 'Quality products, delivered to your door', '#2563eb', '#64748b', '#f59e0b',
        '#ffffff', '#1e293b', 'Inter', 'Welcome to My Store',
        'Discover our curated selection of quality products',
        'USD', '$', '© 2025 My Store. All rights reserved.');
