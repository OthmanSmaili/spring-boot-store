CREATE TABLE product_images
(
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    product_id BIGINT       NOT NULL,
    filename   VARCHAR(255) NOT NULL,
    position   INT          NOT NULL,
    CONSTRAINT product_images_products_id_fk
        FOREIGN KEY (product_id) REFERENCES products (id) ON DELETE CASCADE
);

CREATE INDEX product_images_product_position_idx ON product_images (product_id, position);
