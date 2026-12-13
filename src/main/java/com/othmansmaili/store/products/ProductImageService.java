package com.othmansmaili.store.products;

import lombok.AllArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@AllArgsConstructor
public class ProductImageService {
    public static final int MAX_IMAGES_PER_PRODUCT = 6;

    private final ProductRepository productRepository;
    private final ImageStorageService storage;
    private final ProductMapper productMapper;

    @Transactional
    public ProductDto.ImageDto addImage(Long productId, MultipartFile file) {
        var product = findProduct(productId);
        if (product.getImages().size() >= MAX_IMAGES_PER_PRODUCT) {
            throw new InvalidProductImageException("A product can have at most " + MAX_IMAGES_PER_PRODUCT + " images");
        }
        var filename = storage.store(file);
        // If the transaction doesn't commit, don't leave an orphaned file behind.
        onRollback(() -> storage.delete(filename));

        var image = new ProductImage(product, filename, product.getImages().size());
        product.getImages().add(image);
        // The product is managed, so flushing cascades PERSIST to this same instance and assigns its id.
        // (save() would merge, which persists a copy and leaves `image` without an id.)
        productRepository.flush();
        return productMapper.toDto(image);
    }

    @Transactional
    public void deleteImage(Long productId, Long imageId) {
        var product = findProduct(productId);
        var image = product.getImages().stream()
                .filter(i -> i.getId().equals(imageId))
                .findFirst()
                .orElseThrow(ProductNotFoundException::new);
        product.getImages().remove(image);
        renumber(product.getImages());
        onCommit(() -> storage.delete(image.getFilename()));
    }

    @Transactional
    public List<ProductDto.ImageDto> reorderImages(Long productId, List<Long> imageIds) {
        var product = findProduct(productId);
        var byId = product.getImages().stream()
                .collect(Collectors.toMap(ProductImage::getId, Function.identity()));
        if (imageIds.size() != byId.size() || !byId.keySet().equals(new HashSet<>(imageIds))) {
            throw new InvalidProductImageException("Image order must list each of the product's images exactly once");
        }
        for (int i = 0; i < imageIds.size(); i++) {
            byId.get(imageIds.get(i)).setPosition(i);
        }
        product.getImages().sort(Comparator.comparingInt(ProductImage::getPosition));
        return product.getImages().stream().map(productMapper::toDto).toList();
    }

    // Deletes the product (image rows cascade) and removes its files once that has committed,
    // so a failed delete (e.g. product referenced by an order) keeps its images.
    @Transactional
    public void deleteProduct(Long productId) {
        var product = findProduct(productId);
        var filenames = product.getImages().stream().map(ProductImage::getFilename).toList();
        productRepository.delete(product);
        productRepository.flush();
        onCommit(() -> filenames.forEach(storage::delete));
    }

    private Product findProduct(Long productId) {
        return productRepository.findById(productId).orElseThrow(ProductNotFoundException::new);
    }

    private static void renumber(List<ProductImage> images) {
        for (int i = 0; i < images.size(); i++) {
            images.get(i).setPosition(i);
        }
    }

    private static void onCommit(Runnable action) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                action.run();
            }
        });
    }

    private static void onRollback(Runnable action) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status != STATUS_COMMITTED) action.run();
            }
        });
    }
}
