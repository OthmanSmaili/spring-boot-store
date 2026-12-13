package com.othmansmaili.store.products;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

@Mapper(componentModel = "spring")
public interface ProductMapper {
    ProductDto toDto(Product product);

    ProductDto.CategoryDto toDto(Category category);

    ProductDto.ImageDto toDto(ProductImage image);

    // The controller resolves the category from the repository; mapping it here would
    // create a detached Category or overwrite the id of the product's managed one.
    // Images are managed only through ProductImageController.
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "images", ignore = true)
    Product toEntity(ProductDto productDto);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "category", ignore = true)
    @Mapping(target = "images", ignore = true)
    void update(ProductDto productDto, @MappingTarget Product product);
}
