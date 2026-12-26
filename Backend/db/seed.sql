-- Demo data. Every person, phone number, email and amount here is invented.
-- The password '!' is not a valid hash, so no seeded account has a password.
-- Demo accounts are opened with POST /api/auth/demo-login.

INSERT INTO users (id, Firstname, LastName, Email, PhoneNumber, DateofBrith, Gender, Password, role, is_demo, verification_status, created_at) VALUES
(1, 'Rently', 'Platform', 'platform@rently.example', NULL, NULL, NULL, '!', 'admin', 0, 'verified', NOW() - INTERVAL 60 DAY),
(2, 'Demo', 'Admin', 'admin@rently.example', '01000000002', '1990-01-01', 'Other', '!', 'demo_admin', 1, 'verified', NOW() - INTERVAL 60 DAY),
(3, 'Karim', 'Nabil', 'owner@rently.example', '01000000003', '1991-04-12', 'Male', '!', 'user', 1, 'verified', NOW() - INTERVAL 45 DAY),
(4, 'Salma', 'Fathy', 'renter@rently.example', '01000000004', '1996-09-23', 'Female', '!', 'user', 1, 'verified', NOW() - INTERVAL 30 DAY),
(5, 'Youssef', 'Adel', 'youssef@rently.example', '01000000005', '1988-02-03', 'Male', '!', 'user', 1, 'verified', NOW() - INTERVAL 12 DAY),
(6, 'Mona', 'Sherif', 'mona@rently.example', '01000000006', '1994-07-30', 'Female', '!', 'user', 1, 'verified', NOW() - INTERVAL 8 DAY),
(7, 'Tarek', 'Hosny', 'tarek@rently.example', '01000000007', '1999-11-15', 'Male', '!', 'user', 1, 'unverified', NOW() - INTERVAL 3 DAY);

INSERT INTO profiles (user_id, bio, governorate, city) VALUES
(1, NULL, NULL, NULL),
(2, 'Read-only demo admin.', 'القاهرة', 'مدينة نصر'),
(3, 'I rent out laptops and event lighting.', 'القاهرة', 'مدينة نصر'),
(4, 'Video editor and part-time streamer.', 'الجيزة', '6 أكتوبر'),
(5, 'Gaming and streaming gear.', 'الجيزة', 'الجيزة'),
(6, 'Event planner.', 'القاهرة', 'الزمالك'),
(7, NULL, 'القاهرة', 'حلوان');

INSERT INTO categories (id, name, icon, slug, parent_id) VALUES
(1, 'Electronics', 'Laptop', 'electronics', NULL),
(2, 'Camera & Creator Gear', 'Camera', 'camera-creator-gear', NULL),
(3, 'Events', 'Gift', 'events', NULL);

INSERT INTO categories (id, name, icon, slug, parent_id) VALUES
(4, 'Laptops', 'Laptop', 'laptops', 1),
(5, 'Gaming', 'Headset', 'gaming', 1),
(6, 'Webcams', 'Camera', 'webcams', 2),
(7, 'Stage Lighting', 'Gift', 'stage-lighting', 3);

INSERT INTO products (id, seller_id, category_id, name, description, price_per_hour, price_per_day, price_per_week, price_per_month, deposit_amount, location, is_featured, created_at) VALUES
(1, 3, 4, '15-inch Business Laptop', 'A reliable 15-inch laptop for office work, study and presentations.\nFull-size keyboard with number pad.\nCharger included.', NULL, 250.00, NULL, NULL, 1500.00, 'القاهرة - مدينة نصر', 1, NOW() - INTERVAL 40 DAY),
(2, 3, 4, '14-inch Travel Laptop', 'Light and slim, easy to carry between meetings.\nGood battery life and a bright screen.\nCharger and sleeve included.', NULL, NULL, 1200.00, NULL, 1500.00, 'القاهرة - مدينة نصر', 0, NOW() - INTERVAL 38 DAY),
(3, 5, 5, 'White RGB Mechanical Keyboard', 'Compact mechanical keyboard with a volume knob and RGB backlight.\nWorks with PC and consoles.\nUSB-C cable included.', NULL, 60.00, NULL, NULL, 300.00, 'الجيزة - الجيزة', 1, NOW() - INTERVAL 11 DAY),
(4, 5, 5, 'RGB Gaming Mouse', 'Wired gaming mouse with programmable buttons and adjustable sensitivity.\nComfortable for long sessions.', NULL, 40.00, NULL, NULL, 150.00, 'الجيزة - الجيزة', 0, NOW() - INTERVAL 11 DAY),
(5, 5, 5, 'Gaming Set: Keyboard and Mouse', 'The white mechanical keyboard and the RGB mouse together.\nA good choice for a tournament weekend or a streaming setup.', NULL, 90.00, NULL, NULL, 400.00, 'الجيزة - الجيزة', 0, NOW() - INTERVAL 10 DAY),
(6, 4, 6, 'Full HD Webcam', '1080p webcam with a built-in microphone and a flexible stand.\nPlug it in and it works, no driver needed.', NULL, 75.00, NULL, NULL, 250.00, 'الجيزة - 6 أكتوبر', 1, NOW() - INTERVAL 20 DAY),
(7, 3, 7, 'LED Par Stage Light', 'Colour-changing LED par light for parties, stages and photo sessions.\nSound-activated and DMX modes.\nPower cable included.', 80.00, NULL, NULL, NULL, 500.00, 'القاهرة - مدينة نصر', 1, NOW() - INTERVAL 35 DAY),
(8, 6, 7, 'Set of Four Stage Lights', 'Four matching LED par lights with cables.\nEnough for a small stage or a dance floor.\nHelp with setup is available on request.', NULL, 900.00, NULL, NULL, 2000.00, 'القاهرة - الزمالك', 0, NOW() - INTERVAL 7 DAY);

INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES
(1, '/seed/laptop-silver-1.webp', 1, 0),
(1, '/seed/laptop-silver-2.webp', 0, 1),
(2, '/seed/laptop-pro.webp', 1, 0),
(3, '/seed/keyboard-1.webp', 1, 0),
(3, '/seed/keyboard-2.webp', 0, 1),
(4, '/seed/mouse-1.webp', 1, 0),
(4, '/seed/mouse-2.webp', 0, 1),
(5, '/seed/keyboard-2.webp', 1, 0),
(5, '/seed/mouse-2.webp', 0, 1),
(6, '/seed/webcam-1.webp', 1, 0),
(6, '/seed/webcam-2.webp', 0, 1),
(7, '/seed/light-1.webp', 1, 0),
(7, '/seed/light-3.webp', 0, 1),
(8, '/seed/light-2.webp', 1, 0);

INSERT INTO product_reviews (product_id, user_id, rating, comment, created_at) VALUES
(1, 4, 5, 'Clean, fast and exactly as described. Pick-up took five minutes.', NOW() - INTERVAL 9 DAY),
(1, 6, 4, 'Good laptop for a two-day workshop.', NOW() - INTERVAL 5 DAY),
(3, 4, 5, 'Lovely keyboard to type on.', NOW() - INTERVAL 4 DAY),
(7, 6, 5, 'Bright, and the sound mode works well.', NOW() - INTERVAL 6 DAY),
(6, 5, 4, 'Picture is sharp. The microphone is fine for calls.', NOW() - INTERVAL 2 DAY);

INSERT INTO favorites (user_id, product_id) VALUES (4, 1), (4, 7), (4, 3), (3, 6);

-- total_price of a request = fee + deposit. rentals keep the two apart.
INSERT INTO rental_requests (id, product_id, buyer_id, seller_id, start_datetime, end_datetime, rental_type, total_price, request_status, payment_method, created_at, responded_at) VALUES
(1, 1, 4, 3, CURDATE() - INTERVAL 12 DAY + INTERVAL 10 HOUR, CURDATE() - INTERVAL 10 DAY + INTERVAL 17 HOUR, 'daily', 2250.00, 'accepted', 'wallet', NOW() - INTERVAL 13 DAY, NOW() - INTERVAL 13 DAY),
(2, 3, 4, 5, CURDATE() - INTERVAL 1 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 3 DAY + INTERVAL 17 HOUR, 'daily', 600.00, 'accepted', 'wallet', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY),
(3, 7, 6, 3, CURDATE() - INTERVAL 7 DAY + INTERVAL 18 HOUR, CURDATE() - INTERVAL 7 DAY + INTERVAL 23 HOUR, 'hourly', 900.00, 'accepted', 'wallet', NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 8 DAY),
(4, 7, 5, 3, CURDATE() - INTERVAL 10 DAY + INTERVAL 18 HOUR, CURDATE() - INTERVAL 10 DAY + INTERVAL 22 HOUR, 'hourly', 820.00, 'accepted', 'wallet', NOW() - INTERVAL 11 DAY, NOW() - INTERVAL 11 DAY),
(5, 1, 6, 3, CURDATE() + INTERVAL 6 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 7 DAY + INTERVAL 17 HOUR, 'daily', 2000.00, 'pending', 'wallet', NOW() - INTERVAL 5 HOUR, NULL),
(6, 8, 4, 6, CURDATE() + INTERVAL 5 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 5 DAY + INTERVAL 23 HOUR, 'daily', 2900.00, 'accepted', 'wallet', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 20 HOUR),
(7, 6, 5, 4, CURDATE() + INTERVAL 2 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 4 DAY + INTERVAL 17 HOUR, 'daily', 475.00, 'pending', 'wallet', NOW() - INTERVAL 3 HOUR, NULL);

INSERT INTO rentals (id, product_id, buyer_id, start_datetime, end_datetime, rental_type, total_price, deposit_paid, status, payment_method, payment_status, rental_request_id, commission_amount, dispute_status, dispute_reason, dispute_opened_at, notes, delivery_status, delivery_photos, created_at) VALUES
(1, 1, 4, CURDATE() - INTERVAL 12 DAY + INTERVAL 10 HOUR, CURDATE() - INTERVAL 10 DAY + INTERVAL 17 HOUR, 'daily', 750.00, 1500.00, 'returned', 'wallet', 'released_to_lessor', 1, 75.00, 'none', NULL, NULL, NULL, 'confirmed', '["/seed/laptop-silver-2.webp"]', NOW() - INTERVAL 13 DAY),
(2, 3, 4, CURDATE() - INTERVAL 1 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 3 DAY + INTERVAL 17 HOUR, 'daily', 300.00, 300.00, 'active', 'wallet', 'held_in_escrow', 2, 0.00, 'none', NULL, NULL, NULL, 'confirmed', '["/seed/keyboard-1.webp"]', NOW() - INTERVAL 2 DAY),
(3, 7, 6, CURDATE() - INTERVAL 7 DAY + INTERVAL 18 HOUR, CURDATE() - INTERVAL 7 DAY + INTERVAL 23 HOUR, 'hourly', 400.00, 500.00, 'active', 'wallet', 'disputed', 3, 40.00, 'pending_resolution', 'One of the LEDs stopped working after the event.\n__IMAGES__:["/seed/light-3.webp"]', NOW() - INTERVAL 6 DAY, NULL, 'confirmed', '["/seed/light-1.webp"]', NOW() - INTERVAL 8 DAY),
(4, 7, 5, CURDATE() - INTERVAL 10 DAY + INTERVAL 18 HOUR, CURDATE() - INTERVAL 10 DAY + INTERVAL 22 HOUR, 'hourly', 320.00, 500.00, 'returned', 'wallet', 'released_to_lessor', 4, 32.00, 'resolved', 'The power cable was missing.', NOW() - INTERVAL 9 DAY, '\nAdmin Resolution: Cable replaced from the deposit.\n__SELLER_AWARD__:100\n__BUYER_REFUND__:400', 'confirmed', '["/seed/light-1.webp"]', NOW() - INTERVAL 11 DAY),
(5, 8, 4, CURDATE() + INTERVAL 5 DAY + INTERVAL 10 HOUR, CURDATE() + INTERVAL 5 DAY + INTERVAL 23 HOUR, 'daily', 900.00, 2000.00, 'pending', 'wallet', 'pending', 6, 0.00, 'none', NULL, NULL, NULL, 'pending', NULL, NOW() - INTERVAL 20 HOUR);

INSERT INTO booking_blackout (product_id, start_datetime, end_datetime, rental_id)
SELECT product_id, start_datetime, end_datetime, id FROM rentals;

INSERT INTO withdrawal_requests (id, user_id, amount, method, account_details, status, admin_notes, created_at) VALUES
(1, 3, 500.00, 'Vodafone Cash', 'demo-account-3', 'approved', 'Transfer successful', NOW() - INTERVAL 5 DAY),
(2, 3, 200.00, 'Instapay', 'demo-account-3', 'pending', NULL, NOW() - INTERVAL 1 DAY);

INSERT INTO wallets (id, user_id) VALUES (1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (6, 6), (7, 7);

INSERT INTO transactions (wallet_id, type, amount, description, reference_id, created_at) VALUES
(4, 'deposit_escrow', 9000.00, 'Wallet top-up via Demo', NULL, NOW() - INTERVAL 14 DAY),
(5, 'deposit_escrow', 2000.00, 'Wallet top-up via Demo', NULL, NOW() - INTERVAL 12 DAY),
(6, 'deposit_escrow', 3000.00, 'Wallet top-up via Demo', NULL, NOW() - INTERVAL 9 DAY),
(4, 'payment_out', 2250.00, 'Payment for rental (Held in escrow)', 1, NOW() - INTERVAL 13 DAY),
(3, 'escrow_release', 675.00, 'Rental income released', 1, NOW() - INTERVAL 10 DAY),
(1, 'commission_earned', 75.00, 'Commission earned from rental', 1, NOW() - INTERVAL 10 DAY),
(4, 'deposit_escrow', 1500.00, 'Security deposit refunded', 1, NOW() - INTERVAL 10 DAY),
(4, 'payment_out', 600.00, 'Payment for rental (Held in escrow)', 2, NOW() - INTERVAL 2 DAY),
(6, 'payment_out', 900.00, 'Payment for rental (Held in escrow)', 3, NOW() - INTERVAL 8 DAY),
(3, 'escrow_release', 360.00, 'Partial release: Rental fee (Disputed)', 3, NOW() - INTERVAL 6 DAY),
(1, 'commission_earned', 40.00, 'Commission from disputed rental', 3, NOW() - INTERVAL 6 DAY),
(5, 'payment_out', 820.00, 'Payment for rental (Held in escrow)', 4, NOW() - INTERVAL 11 DAY),
(3, 'escrow_release', 288.00, 'Partial release: Rental fee (Disputed)', 4, NOW() - INTERVAL 9 DAY),
(1, 'commission_earned', 32.00, 'Commission from disputed rental', 4, NOW() - INTERVAL 9 DAY),
(3, 'escrow_release', 100.00, 'Dispute resolution: Damage compensation', 4, NOW() - INTERVAL 8 DAY),
(5, 'deposit_escrow', 400.00, 'Dispute resolution: Deposit refund', 4, NOW() - INTERVAL 8 DAY),
(3, 'withdrawal', 500.00, 'Withdrawal request created', 1, NOW() - INTERVAL 5 DAY),
(3, 'withdrawal', 200.00, 'Withdrawal request created', 2, NOW() - INTERVAL 1 DAY);

-- Balances always come from the transactions above.
UPDATE wallets SET available_balance = COALESCE((
  SELECT SUM(CASE WHEN t.type IN ('payment_out', 'withdrawal') THEN -t.amount ELSE t.amount END)
  FROM transactions t WHERE t.wallet_id = wallets.id), 0);

UPDATE wallets SET pending_balance = COALESCE((
  SELECT SUM(r.total_price + r.deposit_paid) FROM rentals r JOIN products p ON r.product_id = p.id
  WHERE p.seller_id = wallets.user_id AND r.payment_status = 'held_in_escrow'), 0);

INSERT INTO transactions (wallet_id, type, amount, description, reference_id, created_at) VALUES
(3, 'commission_deduction', 75.00, 'Platform commission deduction', 1, NOW() - INTERVAL 10 DAY),
(5, 'deposit_escrow', 600.00, 'Incoming escrow for rental', 2, NOW() - INTERVAL 2 DAY);

INSERT INTO conversations (id, sender_id, receiver_id, product_id, last_message_at, created_at) VALUES
(1, 4, 3, 1, NOW() - INTERVAL 2 HOUR, NOW() - INTERVAL 13 DAY),
(2, 4, 5, 3, NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 2 DAY),
(3, 6, 3, 7, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 8 DAY);

INSERT INTO messages (conversation_id, sender_id, message_text, is_read, created_at) VALUES
(1, 4, 'Hi! Is the laptop available next week as well?', 1, NOW() - INTERVAL 4 HOUR),
(1, 3, 'Yes, it is free from Sunday. Do you need the charger too?', 1, NOW() - INTERVAL 3 HOUR),
(1, 4, 'Yes please. I will send a request today.', 0, NOW() - INTERVAL 2 HOUR),
(2, 5, 'The keyboard is ready for pick-up.', 1, NOW() - INTERVAL 2 DAY),
(2, 4, 'Picked it up, thank you!', 0, NOW() - INTERVAL 1 DAY),
(3, 6, 'One light flickers. Is that normal?', 1, NOW() - INTERVAL 7 DAY),
(3, 3, 'No, that was fine before. I will report it so the admin can check.', 0, NOW() - INTERVAL 6 DAY);

INSERT INTO notifications (user_id, sender_id, type, message, related_id, is_read, created_at) VALUES
(3, 6, 'rental_request', 'New rental request for your product: 15-inch Business Laptop', 5, 0, NOW() - INTERVAL 5 HOUR),
(4, 5, 'rental_request', 'New rental request for your product: Full HD Webcam', 7, 0, NOW() - INTERVAL 3 HOUR),
(4, 6, 'request_accepted', 'Your rental request for Set of Four Stage Lights has been accepted', 6, 0, NOW() - INTERVAL 20 HOUR);
