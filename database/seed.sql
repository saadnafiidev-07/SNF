-- =========================================================
-- SNF - SEED DATA (categories + the 8 demo products)
-- Import AFTER schema.sql. Safe to import again (INSERT IGNORE).
-- =========================================================

USE snf_db;
SET NAMES utf8mb4;

INSERT IGNORE INTO categories (id, slug, name_en, name_fr, name_ar, sort_order) VALUES
    (1, 'electronics', 'Electronics', 'Électronique', 'الإلكترونيات', 1),
    (2, 'fashion', 'Fashion', 'Mode', 'الأزياء', 2),
    (3, 'home', 'Home & Living', 'Maison et décoration', 'المنزل والديكور', 3),
    (4, 'accessories', 'Accessories', 'Accessoires', 'الإكسسوارات', 4);

INSERT IGNORE INTO products (id, category_id, name_en, name_fr, name_ar, description_en, description_fr, description_ar, price, old_price, rating, reviews_count, stock, image, is_featured) VALUES
    (1, 1, 'Wireless Headphones', 'Casque sans fil', 'سماعات لاسلكية', 'High-quality wireless headphones with clear sound and comfortable design.', 'Casque sans fil de haute qualité avec un son clair et un design confortable.', 'سماعات لاسلكية بجودة عالية وصوت واضح وتصميم مريح.', 299.00, 399.00, 4.8, 124, 15, 'headphones.jpg', 1),
    (2, 1, 'Smart Watch', 'Montre connectée', 'ساعة ذكية', 'Smart watch with fitness tracking and modern features.', 'Montre connectée avec suivi sportif et fonctionnalités modernes.', 'ساعة ذكية بتتبع النشاط الرياضي وميزات حديثة.', 499.00, 599.00, 4.7, 98, 12, 'smart-watch.jpg', 1),
    (3, 2, 'Casual Sneakers', 'Baskets décontractées', 'حذاء رياضي', 'Comfortable everyday sneakers with a stylish design.', 'Baskets confortables pour tous les jours avec un design élégant.', 'حذاء رياضي مريح للاستعمال اليومي بتصميم أنيق.', 349.00, 429.00, 4.6, 76, 20, 'sneakers.jpg', 1),
    (4, 4, 'Travel Backpack', 'Sac à dos de voyage', 'حقيبة ظهر للسفر', 'Spacious and durable backpack for travel and everyday use.', 'Sac à dos spacieux et résistant pour les voyages et le quotidien.', 'حقيبة ظهر واسعة ومتينة للسفر والاستعمال اليومي.', 229.00, 279.00, 4.5, 63, 18, 'backpack.jpg', 1),
    (5, 3, 'Modern Desk Lamp', 'Lampe de bureau moderne', 'مصباح مكتب عصري', 'Minimalist desk lamp suitable for work and study.', 'Lampe de bureau minimaliste idéale pour le travail et les études.', 'مصباح مكتب بتصميم بسيط مناسب للعمل والدراسة.', 179.00, 219.00, 4.4, 45, 10, 'desk-lamp.jpg', 1),
    (6, 1, 'Bluetooth Speaker', 'Enceinte Bluetooth', 'مكبر صوت بلوتوث', 'Portable Bluetooth speaker with powerful sound.', 'Enceinte Bluetooth portable avec un son puissant.', 'مكبر صوت بلوتوث محمول بصوت قوي.', 259.00, 319.00, 4.8, 112, 0, 'speaker.jpg', 1),
    (7, 4, 'Classic Sunglasses', 'Lunettes de soleil classiques', 'نظارات شمسية كلاسيكية', 'Classic sunglasses with a lightweight frame.', 'Lunettes de soleil classiques avec une monture légère.', 'نظارات شمسية كلاسيكية بإطار خفيف.', 149.00, 199.00, 4.3, 39, 25, 'sunglasses.jpg', 0),
    (8, 3, 'Coffee Set', 'Service à café', 'طقم القهوة', 'Elegant coffee set for your home and special occasions.', 'Service à café élégant pour votre maison et vos occasions spéciales.', 'طقم قهوة أنيق لمنزلك ومناسباتك الخاصة.', 199.00, 249.00, 4.6, 58, 14, 'coffee-set.jpg', 0);