package com.othmansmaili.store.products;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/categories")
@Tag(name = "Categories")
public class CategoryController {
    private final CategoryRepository categoryRepository;
    private final ProductMapper productMapper;

    public record CreateCategoryRequest(@NotBlank @Size(max = 255) String name) {}

    @GetMapping
    @Operation(summary = "Get all categories")
    public List<ProductDto.CategoryDto> getAllCategories() {
        return categoryRepository.findAllByOrderByNameAsc().stream().map(productMapper::toDto).toList();
    }

    @PostMapping
    @Operation(summary = "Create a category")
    public ResponseEntity<ProductDto.CategoryDto> createCategory(
        @Valid @RequestBody CreateCategoryRequest request,
        UriComponentsBuilder uriBuilder
    ) {
        var category = categoryRepository.save(new Category(request.name().trim()));
        var uri = uriBuilder.path("/api/categories/{id}").buildAndExpand(category.getId()).toUri();
        return ResponseEntity.created(uri).body(productMapper.toDto(category));
    }
}
