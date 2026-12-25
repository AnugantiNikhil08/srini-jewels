-- seed.sql --
-- Database seed data for Aura Jewellery E-Commerce
-- Run after migrating: prisma migrate dev --seed

-- 1. Admin User (password: Admin@123 hashed with bcrypt)
INSERT INTO "User" ("id", "name", "email", "password", "role", "emailVerified", "createdAt", "updatedAt") VALUES
('user-admin-001', 'Aura Admin', 'admin@aura.com', '$2b$12$b6sCbIIMhcaHHXsbSrFfhuN9wq3F09HuzNG9e.wWLVTjZgnF8/.qi', 'admin', NOW(), NOW(), NOW()),
('user-cust-001', 'Priya Sharma', 'priya.sharma@email.com', '$2b$12$b6sCbIIMhcaHHXsbSrFfhuN9wq3F09HuzNG9e.wWLVTjZgnF8/.qi', 'customer', NOW(), NOW(), NOW()),
('user-cust-002', 'Rahul Menon', 'rahul.menon@email.com', '$2b$12$b6sCbIIMhcaHHXsbSrFfhuN9wq3F09HuzNG9e.wWLVTjZgnF8/.qi', 'customer', NOW(), NOW(), NOW()),
('user-cust-003', 'Anita Singh', 'anita.singh@email.com', '$2b$12$b6sCbIIMhcaHHXsbSrFfhuN9wq3F09HuzNG9e.wWLVTjZgnF8/.qi', 'customer', NOW(), NOW(), NOW());

-- 2. Customer Profiles
INSERT INTO "CustomerProfile" ("id", "userId", "phone", "address", "city", "postalCode", "wishlist", "totalSpent", "totalOrders", "createdAt", "updatedAt") VALUES
('user-cust-001', 'user-cust-001', '+91-98765 12340', '123 MG Road, Bangalore', 'Bangalore', '560001', ARRAY['prod-007','prod-002'], 185000, 1, NOW(), NOW()),
('user-cust-002', 'user-cust-002', '+91-98765 12341', '45 Juhu Tara Road, Mumbai', 'Mumbai', '400054', ARRAY['prod-003','prod-011'], 125000, 1, NOW(), NOW()),
('user-cust-003', 'user-cust-003', '+91-98765 12342', 'Salt Lake Sector 3, Kolkata', 'Kolkata', '700094', ARRAY[]::text[], 0, 0, NOW(), NOW());

-- 3. Metal Rates (Live updating)
INSERT INTO "MetalRate" ("id", "metalType", "pricePerGram", "effectiveFrom", "createdAt") VALUES
('rate-22k', '22K Gold', 5850, NOW(), NOW()),
('rate-18k', '18K Gold', 4780, NOW(), NOW()),
('rate-silver', 'Silver', 78, NOW(), NOW());

-- 4. Products (12 realistic jewellery products)
-- Product 1: Temple Gold Necklace (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-001', 'Temple Gold Necklace', 'temple-gold-necklace', 'Necklaces', '22K Gold', 'Traditional temple design necklace with intricate carvings and embedded diamonds', 185000, 'INR', '22K Gold', '22K', 32, 15000, 25000, 'SKU-NEC-001', ARRAY['/products/temple-necklace-1.jpg', '/products/temple-necklace-2.jpg', '/products/temple-necklace-3.jpg'], true, false, 100, NOW(), NOW());

-- Product 2: Rose Gold Diamond Ring (18K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-002', 'Rose Gold Diamond Ring', 'rose-gold-diamond-ring', 'Rings', '18K Gold', 'Elegant rose gold ring with natural diamonds, perfect for engagements', 45000, 'INR', '18K Gold', '18K', 4.5, 8000, 12000, 'SKU-RNG-002', ARRAY['/products/rose-ring-1.jpg', '/products/rose-ring-2.jpg'], true, false, 150, NOW(), NOW());

-- Product 3: Bridal Diamond Set (18K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-003', 'Bridal Diamond Set', 'bridal-diamond-set', 'Bridal Sets', '18K Gold', 'Complete bridal set with necklace and matching earrings, heavy diamond work', 750000, 'INR', '18K Gold', '18K', 85, 85000, 150000, 'SKU-SET-003', ARRAY['/products/bridal-set-1.jpg', '/products/bridal-set-2.jpg', '/products/bridal-set-3.jpg', '/products/bridal-set-4.jpg'], true, false, 5, NOW(), NOW());

-- Product 4: Golden Jhumkas (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-004', 'Golden Jhumkas', 'golden-jhumkas', 'Earrings', '22K Gold', 'Traditional golden jhumkas with pearl drops, perfect for festive occasions', 62000, 'INR', '22K Gold', '22K', 10.5, 5000, 8000, 'SKU-EAR-004', ARRAY['/products/jhumkas-1.jpg', '/products/jhumkas-2.jpg'], true, false, 200, NOW(), NOW());

-- Product 5: Infinity Diamond Band (18K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-005', 'Infinity Diamond Band', 'infinity-diamond-band', 'Rings', '18K Gold', 'Contemporary infinity loop band with micro-pave diamonds', 32000, 'INR', '18K Gold', '18K', 3.2, 4500, 6000, 'SKU-RNG-005', ARRAY['/products/infinity-band-1.jpg', '/products/infinity-band-2.jpg'], false, false, 300, NOW(), NOW());

-- Product 6: Peacock Meenakari Bangles (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-006', 'Peacock Meenakari Bangles', 'peacock-bangles', 'Bangles', '22K Gold', 'Handcrafted peacock design bangles with Meenakari enamel work', 210000, 'INR', '22K Gold', '22K', 35.5, 18000, 20000, 'SKU-BAN-006', ARRAY['/products/bangles-1.jpg', '/products/bangles-2.jpg', '/products/bangles-3.jpg'], false, false, 80, NOW(), NOW());

-- Product 7: Royal Emerald Choker (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-007', 'Royal Emerald Choker', 'royal-emerald-choker', 'Necklaces', '22K Gold', 'Royal emerald choker with Kundan setting and polished emeralds', 345000, 'INR', '22K Gold', '22K', 42, 25000, 50000, 'SKU-NEC-007', ARRAY['/products/emerald-choker-1.jpg', '/products/emerald-choker-2.jpg', '/products/emerald-choker-3.jpg'], true, false, 15, NOW(), NOW());

-- Product 8: Minimalist Gold Chain (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-008', 'Minimalist Gold Chain', 'minimalist-gold-chain', 'Daily Wear', '22K Gold', 'Simple everyday minimalist gold chain, 18 inches', 18500, 'INR', '22K Gold', '22K', 3.1, 1500, 0, 'SKU-CHA-008', ARRAY['/products/minimalist-chain-1.jpg', '/products/minimalist-chain-2.jpg'], false, false, 500, NOW(), NOW());

-- Product 9: Floral Diamond Earrings (18K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-009', 'Floral Diamond Earrings', 'floral-diamond-earrings', 'Earrings', '18K Gold', 'Floral pattern earrings with micro-pave diamonds and polki work', 88000, 'INR', '18K Gold', '18K', 8.2, 12000, 18000, 'SKU-EAR-009', ARRAY['/products/floral-earrings-1.jpg', '/products/floral-earrings-2.jpg'], false, false, 120, NOW(), NOW());

-- Product 10: Modern Gold Bracelet (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-010', 'Modern Gold Bracelet', 'modern-gold-bracelet', 'Daily Wear', '22K Gold', 'Contemporary modern link bracelet, adjustable fit', 54000, 'INR', '22K Gold', '22K', 9.1, 3500, 0, 'SKU-BR-010', ARRAY['/products/modern-bracelet-1.jpg', '/products/modern-bracelet-2.jpg'], false, false, 250, NOW(), NOW());

-- Product 11: Elegant Pearl Necklace (22K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-011', 'Elegant Pearl Necklace', 'elegant-pearl-necklace', 'Necklaces', '22K Gold', 'Classic elegance pearl necklace with cultured pearls and gold setting', 125000, 'INR', '22K Gold', '22K', 22, 15000, 20000, 'SKU-NEC-011', ARRAY['/products/pearl-necklace-1.jpg', '/products/pearl-necklace-2.jpg', '/products/pearl-necklace-3.jpg'], true, false, 60, NOW(), NOW());

-- Product 12: Square Cut Solitaire (18K Gold)
INSERT INTO "Product" ("id", "name", "slug", "category", "subcategory", "description", "price", "currency", "metalType", "purity", "weight", "makingCharges", "stoneCost", "sku", "imageUrls", "isFeatured", "isOutOfStock", "stockQuantity", "createdAt", "updatedAt") VALUES
('prod-012', 'Square Cut Solitaire', 'square-cut-solitaire', 'Rings', '18K Gold', 'Square cut solitaire diamond ring in 18K gold, contemporary design', 155000, 'INR', '18K Gold', '18K', 5.5, 25000, 45000, 'SKU-RNG-012', ARRAY['/products/solitaire-1.jpg', '/products/solitaire-2.jpg'], false, false, 100, NOW(), NOW());

-- 5. Sample Orders (5 orders for demonstration)
INSERT INTO "Order" ("id", "orderNumber", "userId", "customerName", "customerEmail", "customerPhone", "status", "paymentMethod", "subtotal", "gstAmount", "totalAmount", "deliveryAddress", "pickup", "notes", "createdAt", "updatedAt") VALUES
('order-001', 'ORD-20240115-001', 'user-cust-001', 'Priya Sharma', 'priya.sharma@email.com', '+91-98765 12340', 'Delivered', 'UPI', 45000, 1350, 46350, 'No. 4, Whitefield Road, Bangalore', false, 'Delivered on time', NOW(), NOW()),
('order-002', 'ORD-20240120-002', 'user-cust-002', 'Rahul Menon', 'rahul.menon@email.com', '+91-98765 12341', 'Shipped', 'Card', 62000, 1860, 63860, 'Flat 5, Marine Lines, Mumbai', false, 'Gift delivery', NOW(), NOW()),
('order-003', 'ORD-20240210-003', NULL, 'Walk-in Customer', 'walkin@aura.com', '+91-98765 12342', 'Pending', 'Cash on Delivery', 18500, 555, 19055, NULL, true, 'Walk-in purchase', NOW(), NOW()),
('order-004', 'ORD-20240305-004', 'user-cust-003', 'Anita Singh', 'anita.singh@email.com', '+91-98765 12343', 'Crafting', 'NetBanking', 345000, 10350, 355350, '22 Park Street, Kolkata', false, 'Birthday gift', NOW(), NOW()),
('order-005', 'ORD-20240315-005', NULL, 'Gift Customer', 'gift@aura.com', '+91-98765 12344', 'Pending', 'Advance Booking', 75000, 2250, 77250, NULL, true, 'Advance booking for wedding', NOW(), NOW());

-- 6. Order Items (linking orders to products)
INSERT INTO "OrderItem" ("id", "orderId", "productId", "productName", "productSlug", "quantity", "priceAtPurchase", "metalWeight", "makingCharges", "stoneCost", "gstRate", "totalPrice") VALUES
('item-001', 'order-001', 'prod-002', 'Rose Gold Diamond Ring', 'rose-gold-diamond-ring', 1, 45000, 4.5, 8000, 12000, 3, 45000),
('item-002', 'order-002', 'prod-004', 'Golden Jhumkas', 'golden-jhumkas', 1, 62000, 10.5, 5000, 8000, 3, 62000),
('item-003', 'order-003', 'prod-008', 'Minimalist Gold Chain', 'minimalist-gold-chain', 1, 18500, 3.1, 1500, 0, 3, 18500),
('item-004', 'order-004', 'prod-007', 'Royal Emerald Choker', 'royal-emerald-choker', 1, 345000, 42, 25000, 50000, 3, 345000),
('item-005', 'order-005', 'prod-003', 'Bridal Diamond Set', 'bridal-diamond-set', 1, 750000, 85, 85000, 150000, 3, 750000);

-- 7. Sample Appointments
INSERT INTO "Appointment" ("id", "bookingId", "userId", "customerName", "customerEmail", "customerPhone", "bookingType", "preferredDate", "preferredTime", "status", "referenceImage", "notes", "createdAt", "updatedAt") VALUES
('appt-001', 'BK-20240115-001', 'user-cust-001', 'Priya Sharma', 'priya.sharma@email.com', '+91-98765 12340', 'In-Store Visit', '2024-01-20T14:00:00Z', '2:00 PM', 'Completed', NULL, 'Bridal consultation', NOW(), NOW()),
('appt-002', 'BK-20240120-002', NULL, 'Rohit Patel', 'rohit.patel@email.com', '+91-98765 12345', 'Live Video Call', '2024-01-25T11:00:00Z', '11:00 AM', 'Confirmed', NULL, 'Virtual shopping session', NOW(), NOW()),
('appt-003', 'BK-20240210-003', NULL, 'Walk-in Customer', 'walkin@aura.com', '+91-98765 12342', 'Custom Design Inquiry', '2024-02-15T16:00:00Z', '4:00 PM', 'Pending', '/images/peacock-design-ref.jpg', 'Custom peacock motif design', NOW(), NOW()),
('appt-004', 'BK-20240305-004', NULL, 'Kavita Roy', 'kavita.roy@email.com', '+91-98765 12346', 'In-Store Visit', '2024-03-10T10:00:00Z', '10:00 AM', 'Rescheduled', NULL, 'Anniversary shopping', NOW(), NOW());

-- 8. Sample Coupons
INSERT INTO "Coupon" ("id", "code", "type", "value", "minOrderValue", "maxDiscount", "usageLimit", "usedCount", "isActive", "startsAt", "endsAt", "createdAt", "updatedAt") VALUES
('coupon-001', 'WELCOME10', 'percentage', 10, 5000, 1000, 500, 120, true, NOW() - INTERVAL '30 days', NOW() + INTERVAL '365 days', NOW(), NOW()),
('coupon-002', 'DIWALI20', 'percentage', 20, 10000, 2000, 100, 85, true, NOW() - INTERVAL '60 days', NOW() + INTERVAL '365 days', NOW(), NOW()),
('coupon-003', 'SAVE15', 'percentage', 15, 3000, 500, 200, 45, true, NOW() - INTERVAL '90 days', NOW() + INTERVAL '365 days', NOW(), NOW()),
('coupon-004', 'FREEDELIVERY', 'fixed_amount', 500, 0, 500, NULL, 0, true, NOW() - INTERVAL '30 days', NULL, NOW(), NOW()),
('coupon-005', 'ANNIVERSARY15', 'percentage', 15, 7000, 1000, 50, 12, true, NOW() - INTERVAL '45 days', NOW() + INTERVAL '365 days', NOW(), NOW());

-- 9. Store Settings
INSERT INTO "StoreSetting" ("id", "key", "value", "updatedAt") VALUES
('setting-gst-rate', 'gst_rate', '3', NOW()),
('setting-whatsapp-number', 'whatsapp_number', '+91-98765 12340', NOW()),
('setting-store-name', 'store_name', 'Aura Jewellery', NOW()),
('setting-store-address', 'store_address', '123 MG Road, Bangalore 560001, Karnataka', NOW()),
('setting-currency', 'currency', '₹', NOW());