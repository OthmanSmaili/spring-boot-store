package com.othmansmaili.store.products;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths = {"category", "images"})
    List<Product> findByCategoryId(Byte categoryId);

    @EntityGraph(attributePaths = {"category", "images"})
    @Query("SELECT p FROM Product p")
    List<Product> findAllWithCategory();
}