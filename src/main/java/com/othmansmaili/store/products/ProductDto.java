package com.othmansmaili.store.products;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private CategoryDto category;

    @Data
    public static class CategoryDto {
        private Byte id;
        private String name;
    }
}