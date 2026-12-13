package com.othmansmaili.store.products;

import lombok.Data;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
public class ProductDto {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private CategoryDto category;
    private List<ImageDto> images = new ArrayList<>();

    @Data
    public static class CategoryDto {
        private Byte id;
        private String name;
    }

    @Data
    public static class ImageDto {
        private Long id;
        private String url;
    }
}