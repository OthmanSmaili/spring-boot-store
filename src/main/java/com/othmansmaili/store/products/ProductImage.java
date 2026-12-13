package com.othmansmaili.store.products;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "product_images")
public class ProductImage {
    // Public URL prefix; WebConfig maps it to the uploads directory.
    public static final String URL_PREFIX = "/uploads/products/";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(name = "filename")
    private String filename;

    @Column(name = "position")
    private int position;

    public ProductImage(Product product, String filename, int position) {
        this.product = product;
        this.filename = filename;
        this.position = position;
    }

    public String getUrl() {
        return URL_PREFIX + filename;
    }
}
