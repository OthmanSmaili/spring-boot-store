package com.othmansmaili.store.products;

import com.othmansmaili.store.common.ErrorDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.AllArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/products/{productId}/images")
@Tag(name = "Products")
public class ProductImageController {
    private final ProductImageService productImageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a product image (JPEG, PNG or WebP)")
    public ResponseEntity<ProductDto.ImageDto> uploadImage(
        @PathVariable Long productId,
        @RequestParam("file") MultipartFile file
    ) {
        var image = productImageService.addImage(productId, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(image);
    }

    @DeleteMapping("/{imageId}")
    @Operation(summary = "Delete a product image")
    public ResponseEntity<Void> deleteImage(@PathVariable Long productId, @PathVariable Long imageId) {
        productImageService.deleteImage(productId, imageId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/order")
    @Operation(summary = "Reorder product images; the first becomes the main image")
    public List<ProductDto.ImageDto> reorderImages(@PathVariable Long productId, @RequestBody List<Long> imageIds) {
        return productImageService.reorderImages(productId, imageIds);
    }

    @ExceptionHandler(InvalidProductImageException.class)
    public ResponseEntity<ErrorDto> handleInvalidImage(InvalidProductImageException e) {
        return ResponseEntity.badRequest().body(new ErrorDto(e.getMessage()));
    }

    @ExceptionHandler(ProductNotFoundException.class)
    public ResponseEntity<Void> handleNotFound() {
        return ResponseEntity.notFound().build();
    }
}
