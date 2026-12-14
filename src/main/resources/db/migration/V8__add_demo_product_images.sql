-- Photos for the demo products seeded in V5. The files ship in src/main/resources/demo-images/products
-- and are served from /uploads/products/ (see WebConfig). Each insert only applies to an untouched demo
-- product: one that still has its seeded name and has no images yet. Flyway runs this once, so images an
-- admin deletes later stay deleted.

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-organic-bananas.webp', 0
FROM products p
WHERE p.name = 'Organic Bananas'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-whole-milk.webp', 0
FROM products p
WHERE p.name = 'Whole Milk 1 Gallon'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-sourdough-bread.webp', 0
FROM products p
WHERE p.name = 'Sourdough Bread Loaf'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-chicken-breasts.webp', 0
FROM products p
WHERE p.name = 'Boneless Skinless Chicken Breasts (1 lb)'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-olive-oil.webp', 0
FROM products p
WHERE p.name = 'Extra Virgin Olive Oil 500ml'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-sparkling-water.webp', 0
FROM products p
WHERE p.name = 'Sparkling Water Lime (12-pack)'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-potato-chips.webp', 0
FROM products p
WHERE p.name = 'Potato Chips Sea Salt 8oz'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-mixed-berries.webp', 0
FROM products p
WHERE p.name = 'Frozen Mixed Berries 16oz'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-toothpaste.webp', 0
FROM products p
WHERE p.name = 'Toothpaste Fresh Mint 6oz'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);

INSERT INTO product_images (product_id, filename, position)
SELECT p.id, 'demo-paper-towels.webp', 0
FROM products p
WHERE p.name = 'Paper Towels 6-Pack'
  AND NOT EXISTS (SELECT 1 FROM product_images i WHERE i.product_id = p.id);
