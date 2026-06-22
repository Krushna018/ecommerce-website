DO $$
DECLARE
  cat_women UUID;
  cat_men UUID;
  cat_tech UUID;
  cat_home UUID;
  cat_acc UUID;
  prod_id UUID;
BEGIN
  -- Insert categories safely
  SELECT id INTO cat_women FROM categories WHERE slug = 'womens-apparel';
  IF NOT FOUND THEN
    INSERT INTO categories (name, slug, description) VALUES ('Women''s Apparel', 'womens-apparel', 'Elevate your wardrobe') RETURNING id INTO cat_women;
  END IF;

  SELECT id INTO cat_men FROM categories WHERE slug = 'mens-apparel';
  IF NOT FOUND THEN
    INSERT INTO categories (name, slug, description) VALUES ('Men''s Apparel', 'mens-apparel', 'Classic and contemporary men''s clothing') RETURNING id INTO cat_men;
  END IF;

  SELECT id INTO cat_tech FROM categories WHERE slug = 'tech-audio';
  IF NOT FOUND THEN
    INSERT INTO categories (name, slug, description) VALUES ('Tech & Audio', 'tech-audio', 'Premium technology and audio equipment') RETURNING id INTO cat_tech;
  END IF;

  SELECT id INTO cat_home FROM categories WHERE slug = 'home-living';
  IF NOT FOUND THEN
    INSERT INTO categories (name, slug, description) VALUES ('Home & Living', 'home-living', 'Beautiful objects for your space') RETURNING id INTO cat_home;
  END IF;

  SELECT id INTO cat_acc FROM categories WHERE slug = 'accessories';
  IF NOT FOUND THEN
    INSERT INTO categories (name, slug, description) VALUES ('Accessories', 'accessories', 'The perfect finishing touch') RETURNING id INTO cat_acc;
  END IF;

  -- 1. Coat
  SELECT id INTO prod_id FROM products WHERE slug = 'classic-navy-wool-coat';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sale_price, sku, status, stock_quantity)
    VALUES ('Classic Navy Wool Coat', 'classic-navy-wool-coat', 'A timeless silhouette crafted from premium Italian wool. Perfect for layering during colder months.', cat_women, 249.00, 199.00, 'W-COAT-01', 'active', 45)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 2. Backpack
  SELECT id INTO prod_id FROM products WHERE slug = 'minimalist-leather-backpack';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Minimalist Leather Backpack', 'minimalist-leather-backpack', 'Handcrafted from full-grain leather. Features a padded laptop sleeve and elegant brass hardware.', cat_acc, 180.00, 'A-BAG-01', 'active', 20)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 3. Headphones
  SELECT id INTO prod_id FROM products WHERE slug = 'wireless-headphones-nc';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Wireless Noise-Cancelling Headphones', 'wireless-headphones-nc', 'Industry-leading noise cancellation and 30-hour battery life. Immerse yourself in pure, high-fidelity sound.', cat_tech, 349.00, 'T-AUD-01', 'active', 100)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 4. Pour-over
  SELECT id INTO prod_id FROM products WHERE slug = 'matte-black-pourover';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sale_price, sku, status, stock_quantity)
    VALUES ('Matte Black Ceramic Pour-Over', 'matte-black-pourover', 'Brews the perfect cup of coffee. The elegant matte black finish looks stunning on any kitchen counter.', cat_home, 45.00, 35.00, 'H-COF-01', 'active', 75)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1544681280-d2dc89922a96?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 5. Oxford
  SELECT id INTO prod_id FROM products WHERE slug = 'organic-cotton-oxford';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Organic Cotton Oxford Shirt', 'organic-cotton-oxford', 'A versatile wardrobe staple made from 100% organic cotton. Breathable, durable, and effortlessly stylish.', cat_men, 85.00, 'M-SHIRT-01', 'active', 120)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 6. Dress
  SELECT id INTO prod_id FROM products WHERE slug = 'silk-slip-dress';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Silk Slip Dress', 'silk-slip-dress', 'Cut on the bias for a flawless drape. This 100% pure silk dress brings effortless elegance to evening wear.', cat_women, 150.00, 'W-DRESS-01', 'active', 30)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1515347619152-113aa0eb06b7?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 7. Watch
  SELECT id INTO prod_id FROM products WHERE slug = 'smart-fitness-watch-x1';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Smart Fitness Watch', 'smart-fitness-watch-x1', 'Track your health metrics with precision. Features a sleek aluminum casing, OLED display, and water resistance.', cat_tech, 199.00, 'T-WAT-01', 'active', 85)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 8. Candle
  SELECT id INTO prod_id FROM products WHERE slug = 'botanical-soy-candle';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sale_price, sku, status, stock_quantity)
    VALUES ('Hand-poured Botanical Candle', 'botanical-soy-candle', 'Scent notes of bergamot, vetiver, and cedarwood. Hand-poured using 100% natural soy wax.', cat_home, 32.00, 26.00, 'H-CAN-01', 'active', 200)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 9. Boots
  SELECT id INTO prod_id FROM products WHERE slug = 'suede-chelsea-boots';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Suede Chelsea Boots', 'suede-chelsea-boots', 'Classic English design meets modern comfort. Features water-resistant suede and a durable crepe sole.', cat_men, 175.00, 'M-SHOE-01', 'active', 60)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 10. Earrings
  SELECT id INTO prod_id FROM products WHERE slug = 'gold-hoop-earrings';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Gold Plated Hoop Earrings', 'gold-hoop-earrings', 'Minimalist, lightweight hoops plated in 18k gold. The perfect everyday accessory.', cat_acc, 65.00, 'A-JEW-01', 'active', 150)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 11. Blanket
  SELECT id INTO prod_id FROM products WHERE slug = 'linen-throw-blanket';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Linen Throw Blanket', 'linen-throw-blanket', 'Woven from premium French flax linen. Gets softer with every wash while adding texture to your living room.', cat_home, 120.00, 'H-TEX-01', 'active', 40)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1580828369019-22204eb58c56?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 12. Keyboard
  SELECT id INTO prod_id FROM products WHERE slug = 'vintage-mechanical-keyboard';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sale_price, sku, status, stock_quantity)
    VALUES ('Vintage Mechanical Keyboard', 'vintage-mechanical-keyboard', 'Tactile, satisfying, and beautiful. Connects via Bluetooth and features hot-swappable key switches.', cat_tech, 145.00, 115.00, 'T-PER-01', 'active', 30)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 13. Tote
  SELECT id INTO prod_id FROM products WHERE slug = 'structured-leather-tote';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Structured Leather Tote', 'structured-leather-tote', 'Spacious enough for a 15-inch laptop, elegant enough for dinner. The ultimate versatile day bag.', cat_acc, 220.00, 'A-BAG-02', 'active', 25)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

  -- 14. Yoga Mat
  SELECT id INTO prod_id FROM products WHERE slug = 'premium-yoga-mat';
  IF NOT FOUND THEN
    INSERT INTO products (title, slug, description, category_id, price, sku, status, stock_quantity)
    VALUES ('Premium Alignment Yoga Mat', 'premium-yoga-mat', 'Non-slip PU leather top with a natural rubber base. Features alignment lines for perfect posture.', cat_acc, 68.00, 'A-FIT-01', 'active', 80)
    RETURNING id INTO prod_id;
    INSERT INTO product_images (product_id, image_url, sort_order) VALUES (prod_id, 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80', 1);
  END IF;

END $$;
