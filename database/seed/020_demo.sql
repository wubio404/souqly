-- SOUQLY Demo Seed Data (Standard SQL for PostgreSQL 16)
-- All demo accounts (@souqly.demo) use password: Demo@123
-- Run via `npm run db:reset` after 001_schema.sql, 000_bootstrap_admin.sql, and 010_reference.sql.

-- ============================================================================
-- 1. Users (42 demo users: IDs 2 to 43; bootstrap admin is ID 1)
-- ============================================================================

INSERT INTO users (email, password_hash, fname, lname, phone_number, user_type, account_status, suspended_until, created_at)
VALUES
  -- Workshop Owners (user_id 2 to 9)
  ('mahmoud.fathy@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mahmoud', 'Fathy',       '01011223301', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '65 days'),
  ('hoda.mansour@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Hoda',    'Mansour',     '01011223302', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '62 days'),
  ('tarek.elsayed@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Tarek',   'El-Sayed',    '01011223303', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '60 days'),
  ('nadia.farouk@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Nadia',   'Farouk',      '01011223304', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '58 days'),
  ('karim.abdelrahman@souqly.demo', '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Karim',   'Abdelrahman', '01011223305', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '55 days'),
  ('mona.helmy@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mona',    'Helmy',       '01011223306', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '52 days'),
  ('ayman.shawky@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Ayman',   'Shawky',      '01011223307', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '50 days'),
  ('salma.gaber@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Salma',   'Gaber',       '01011223308', 'workshop_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '48 days'),

  -- Business Owners (user_id 10 to 19)
  ('omar.hassan@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Omar',    'Hassan',      '01022334401', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '64 days'),
  ('yasmin.adel@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Yasmin',  'Adel',        '01022334402', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '61 days'),
  ('mostafa.ibrahim@souqly.demo',   '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mostafa', 'Ibrahim',     '01022334403', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '59 days'),
  ('dina.samir@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Dina',    'Samir',       '01022334404', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '56 days'),
  ('khaled.nabil@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Khaled',  'Nabil',       '01022334405', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '54 days'),
  ('rania.zaki@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Rania',   'Zaki',        '01022334406', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '51 days'),
  ('hazem.ashraf@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Hazem',   'Ashraf',      '01022334407', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '49 days'),
  ('laila.mostafa@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Laila',   'Mostafa',     '01022334408', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '47 days'),
  ('sherif.naguib@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Sherif',  'Naguib',      '01022334409', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '46 days'),
  ('heba.ramadan@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Heba',    'Ramadan',     '01022334410', 'business_owner', 'active', NULL, CURRENT_TIMESTAMP - INTERVAL '45 days'),

  -- Buyers (user_id 20 to 41)
  ('ahmed.mohamed@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Ahmed',   'Mohamed',     '01033445501', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '60 days'),
  ('mariam.khaled@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mariam',  'Khaled',      '01033445502', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '58 days'),
  ('youssef.ali@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Youssef', 'Ali',         '01033445503', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '56 days'),
  ('nour.hossam@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Nour',    'Hossam',      '01033445504', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '55 days'),
  ('ali.tamer@souqly.demo',         '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Ali',     'Tamer',       '01033445505', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '53 days'),
  ('fatma.ezzat@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Fatma',   'Ezzat',       '01033445506', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '52 days'),
  ('mina.george@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mina',    'George',      '01033445507', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '50 days'),
  ('salma.ahmed@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Salma',   'Ahmed',       '01033445508', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '49 days'),
  ('mohamed.essam@souqly.demo',     '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Mohamed', 'Essam',       '01033445509', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '48 days'),
  ('aya.mahmoud@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Aya',     'Mahmoud',     '01033445510', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '46 days'),
  ('kareem.wael@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Kareem',  'Wael',        '01033445511', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '45 days'),
  ('jana.sherif@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Jana',    'Sherif',      '01033445512', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '44 days'),
  ('hana.mostafa@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Hana',    'Mostafa',     '01033445513', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '42 days'),
  ('omar.tarek@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Omar',    'Tarek',       '01033445514', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '40 days'),
  ('rawan.adel@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Rawan',   'Adel',        '01033445515', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '25 days'),
  ('ziad.hany@souqly.demo',         '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Ziad',    'Hany',        '01033445516', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '20 days'),
  ('farida.samy@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Farida',  'Samy',        '01033445517', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('adham.reda@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Adham',   'Reda',        '01033445518', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '15 days'),
  ('malak.yasser@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Malak',   'Yasser',      '01033445519', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '10 days'),
  ('seif.magdy@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Seif',    'Magdy',       '01033445520', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '38 days'),
  ('layla.nasser@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Layla',   'Nasser',      '01033445521', 'buyer', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '36 days'),
  ('bishoy.emad@souqly.demo',       '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Bishoy',  'Emad',        '01033445522', 'buyer', 'suspended', CURRENT_TIMESTAMP + INTERVAL '7 days', CURRENT_TIMESTAMP - INTERVAL '35 days'),

  -- Additional Admins (user_id 42 and 43)
  ('sara.anwar@souqly.demo',        '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Sara',    'Anwar',       '01044556601', 'admin', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '55 days'),
  ('waleed.fouad@souqly.demo',      '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', 'Waleed',  'Fouad',       '01044556602', 'admin', 'active',    NULL, CURRENT_TIMESTAMP - INTERVAL '50 days');

-- Role Subtypes --------------------------------------------------------------

INSERT INTO workshop_owners (user_id)
VALUES (2), (3), (4), (5), (6), (7), (8), (9);

INSERT INTO business_owners (user_id)
VALUES (10), (11), (12), (13), (14), (15), (16), (17), (18), (19);

INSERT INTO admins (user_id, created_by)
VALUES (42, 1), (43, 1);

INSERT INTO buyers (user_id, street, city, governorate)
VALUES
  (20, '14 Abbas El Akkad St',    'Nasr City',      'Cairo'),
  (21, '7 Road 9',                'Maadi',          'Cairo'),
  (22, '22 El Tahrir St',         'Dokki',          'Giza'),
  (23, '5 Syria St',              'Mohandessin',    'Giza'),
  (24, '31 Smouha Axis',          'Smouha',         'Alexandria'),
  (25, '18 El Gomhoreya St',      'Mansoura',       'Dakahlia'),
  (26, '3 El Nozha St',           'Heliopolis',     'Cairo'),
  (27, '9 Hassan Sabry St',       'Zamalek',        'Cairo'),
  (28, '60 El Geish St',          'Tanta',          'Gharbia'),
  (29, '12 Sidi Gaber St',        'Sidi Gaber',     'Alexandria'),
  (30, '25 90th Street',          'New Cairo',      'Cairo'),
  (31, '8 El Haram St',           'Haram',          'Giza'),
  (32, '41 El Horreya St',        'Assiut',         'Assiut'),
  (33, '2 Corniche El Nile',      'Luxor',          'Luxor'),
  (34, '16 El Salam St',          'Port Said',      'Port Said'),
  (35, '27 El Geish St',          'Suez',           'Suez'),
  (36, '6 Mehwar El Mostakbal',   '6th of October', 'Giza'),
  (37, '11 El Shohada St',        'Zagazig',        'Sharqia'),
  (38, '19 El Nasr St',           'Shubra',         'Cairo'),
  (39, '4 Gamal Abdel Nasser St', 'Damanhour',      'Beheira'),
  (40, '33 El Merghany St',       'Heliopolis',     'Cairo'),
  (41, '10 El Bahr St',           'Fayoum',         'Fayoum');

-- ============================================================================
-- 2. Storefronts (store_id 1 to 12) & Products (pid 1 to 48)
-- ============================================================================
INSERT INTO storefronts (owner_id, brand_name, image_url, description, created_at)
VALUES
  (10, 'Lego World',    '/images/demo/storefronts/LegoWorld/lego-world.jpeg',     '3D printed toys, blocks and keychains.',                CURRENT_TIMESTAMP - INTERVAL '63 days'),
  (11, 'Zara',          '/images/demo/storefronts/Zara/zara.jpeg',                'Everyday cotton and linen clothing.',                   CURRENT_TIMESTAMP - INTERVAL '60 days'),
  (12, 'Ikea',          '/images/demo/storefronts/Ikea/ikea.jpeg',                'Handmade wooden kitchenware, games and shelves.',       CURRENT_TIMESTAMP - INTERVAL '58 days'),
  (13, 'Print Shop',    '/images/demo/storefronts/PrintShop/print-shop.jpeg',     'Printed bags, mugs, shirts and posters.',               CURRENT_TIMESTAMP - INTERVAL '55 days'),
  (14, 'Home Pottery',  '/images/demo/storefronts/HomePottery/home-pottery.jpeg', 'Handmade ceramic mugs, bowls and planters.',            CURRENT_TIMESTAMP - INTERVAL '53 days'),
  (15, 'Home Decor',    '/images/demo/storefronts/HomeDecor/home-decor.jpeg',     'Natural lamps, baskets, cushions and candle holders.',  CURRENT_TIMESTAMP - INTERVAL '50 days'),
  (16, 'Toy World',     '/images/demo/storefronts/ToyWorld/toy-world.jpeg',       '3D printed toys, stands and desk organizers.',          CURRENT_TIMESTAMP - INTERVAL '48 days'),
  (17, 'Leather Club',  '/images/demo/storefronts/LeatherClub/leather-club.jpeg', 'Handmade leather bags, wallets and belts.',             CURRENT_TIMESTAMP - INTERVAL '46 days'),
  (18, 'Cotton Home',   '/images/demo/storefronts/CottonHome/cotton-home.jpeg',   'Embroidered caps, towels, table runners and bags.',     CURRENT_TIMESTAMP - INTERVAL '45 days'),
  (19, 'Gift Box',      '/images/demo/storefronts/GiftBox/gift-box.jpeg',         'Engraved and custom photo gifts.',                      CURRENT_TIMESTAMP - INTERVAL '44 days'),
  (10, 'Party Shop',    '/images/demo/storefronts/PartyShop/party-shop.jpeg',     'Gift sets, desk items and party lights.',               CURRENT_TIMESTAMP - INTERVAL '43 days'),
  (11, 'Nike',          '/images/demo/storefronts/Nike/nike.jpeg',                'Casual hoodies, printed shirts and cotton tote bags.',  CURRENT_TIMESTAMP - INTERVAL '42 days');

INSERT INTO products (store_id, pname, image_url, type, weight, description, price, stock_qty, is_listed)
VALUES
  -- Store 1: Lego World (pid 1 to 4)
(1, 'Lego Blocks',       '/images/demo/storefronts/LegoWorld/lego-blocks.jpeg',         'Toys',         0.050, 'Set of colourful 3D printed building blocks.',               35.00,  120, true),
(1, 'Toy Car',           '/images/demo/storefronts/LegoWorld/toy-car.jpeg',             'Toys',         0.600, 'Small 3D printed racing car with moving wheels.',           240.00,   40, true),
(1, 'Toy Robot',         '/images/demo/storefronts/LegoWorld/toy-robot.jpeg',           'Toys',         0.120, 'Posable 3D printed robot figure.',                          310.00,   55, true),
(1, 'Toy Castle',        '/images/demo/storefronts/LegoWorld/toy-castle.jpeg',          'Toys',         0.800, '3D printed toy castle with towers.',                        420.00,   25, true),

  -- Store 2: Zara (pid 5 to 8)
(2, 'Cotton Shirt',      '/images/demo/storefronts/Zara/cotton-shirt.jpeg',             'Clothing',     0.350, 'Light cotton shirt for everyday wear.',                     380.00,   60, true),
(2, 'Polo Shirt',        '/images/demo/storefronts/Zara/polo-shirt.jpeg',               'Clothing',     0.300, 'Cotton polo shirt with a small embroidered logo.',          290.00,   80, true),
(2, 'Denim Jacket',      '/images/demo/storefronts/Zara/denim-jacket.jpeg',             'Clothing',     0.900, 'Medium-weight blue denim jacket.',                          780.00,   30, true),
(2, 'Linen Scarf',       '/images/demo/storefronts/Zara/linen-scarf.jpeg',              'Accessories',  0.100, 'Thin linen scarf in three colours.',                        160.00,    0, true),

  -- Store 3: Ikea (pid 9 to 12)
(3, 'Cutting Board',     '/images/demo/storefronts/Ikea/cutting-board.jpeg',            'Kitchen',      1.200, 'Solid wood cutting board for the kitchen.',                 260.00,   45, true),
(3, 'Phone Stand',       '/images/demo/storefronts/Ikea/phone-stand.jpeg',              'Accessories',  0.250, 'Simple wooden stand for phones and tablets.',               120.00,  100, true),
(3, 'Chess Set',         '/images/demo/storefronts/Ikea/chess-set.jpeg',                'Games',        2.100, 'Wooden chess pieces with a folding board.',                 650.00,   20, true),
(3, 'Wall Shelf',        '/images/demo/storefronts/Ikea/wall-shelf.jpeg',               'Home',         3.500, 'Floating wall shelf, painted white.',                       410.00,   18, true),

  -- Store 4: Print Shop (pid 13 to 16)
(4, 'Tote Bag',          '/images/demo/storefronts/PrintShop/tote-bag.jpeg',            'Accessories',  0.200, 'Canvas tote bag with a custom print.',                       95.00,  150, true),
(4, 'Coffee Mug',        '/images/demo/storefronts/PrintShop/coffee-mug.jpeg',          'Kitchen',      0.400, 'Ceramic mug printed with your name.',                        85.00,  200, true),
(4, 'Printed Shirt',     '/images/demo/storefronts/PrintShop/printed-shirt.jpeg',       'Clothing',     0.250, 'Cotton T-shirt with a colourful print.',                    210.00,   90, true),
(4, 'Wall Poster',       '/images/demo/storefronts/PrintShop/wall-poster.jpeg',         'Decor',        0.100, 'Art poster printed on thick paper.',                         70.00,  120, true),

  -- Store 5: Home Pottery (pid 17 to 20)
(5, 'Blue Mug',          '/images/demo/storefronts/HomePottery/blue-mug.jpeg',          'Kitchen',      0.350, 'Ceramic mug with a smooth blue finish.',                    110.00,   75, true),
(5, 'Bowl Set',          '/images/demo/storefronts/HomePottery/bowl-set.jpeg',          'Kitchen',      2.400, 'Set of four ceramic dinner bowls.',                         520.00,   22, true),
(5, 'Plant Pot',         '/images/demo/storefronts/HomePottery/plant-pot.jpeg',         'Garden',       1.800, 'Ceramic plant pot with a drainage hole.',                   190.00,   40, true),
(5, 'Drink Coasters',    '/images/demo/storefronts/HomePottery/drink-coasters.jpeg',    'Home',         0.600, 'Six ceramic drink coasters with a cork back.',              150.00,   60, true),

  -- Store 6: Home Decor (pid 21 to 24)
(6, 'Salt Lamp',         '/images/demo/storefronts/HomeDecor/salt-lamp.jpeg',           'Home',         2.000, 'Warm glowing salt lamp with a wooden base.',                340.00,   35, true),
(6, 'Woven Basket',      '/images/demo/storefronts/HomeDecor/woven-basket.jpeg',        'Home',         0.700, 'Handwoven storage basket.',                                 180.00,   50, true),
(6, 'Sofa Cushion',      '/images/demo/storefronts/HomeDecor/sofa-cushion.jpeg',        'Home',         0.900, 'Woven cushion cover with a soft pillow insert.',            275.00,   28, true),
(6, 'Candle Holder',     '/images/demo/storefronts/HomeDecor/candle-holder.jpeg',       'Home',         0.500, 'Smooth wooden holder for pillar candles.',                  130.00,   65, true),

  -- Store 7: Toy World (pid 25 to 28)
(7, 'Desk Stand',        '/images/demo/storefronts/ToyWorld/desk-stand.jpeg',           'Accessories',  0.080, 'Foldable desk stand printed in plastic.',                  60.00,  140, true),
(7, 'Toy Figure',        '/images/demo/storefronts/ToyWorld/toy-figure.jpeg',           'Toys',         0.120, 'Detailed 10 cm toy figure, hand painted.',                  220.00,   45, true),
(7, 'Name Keychain',     '/images/demo/storefronts/ToyWorld/name-keychain.jpeg',        'Gifts',        0.030, 'Keychain printed with any name.',                            40.00,  200, true),
(7, 'Cable Holder',      '/images/demo/storefronts/ToyWorld/cable-holder.jpeg',         'Office',       0.060, 'Holds up to six charging cables.',                           55.00,  110, true),

  -- Store 8: Leather Club (pid 29 to 32)
(8, 'Laptop Sleeve',     '/images/demo/storefronts/LeatherClub/laptop-sleeve.jpeg',     'Accessories',  0.400, 'Fits 13 and 14 inch laptops.',                              480.00,   30, true),
(8, 'Leather Wallet',    '/images/demo/storefronts/LeatherClub/leather-wallet.jpeg',    'Accessories',  0.100, 'Slim leather wallet with six card slots.',                  350.00,   50, true),
(8, 'Passport Holder',   '/images/demo/storefronts/LeatherClub/passport-holder.jpeg',   'Accessories',  0.080, 'Holds a passport and two cards.',                           230.00,   70, true),
(8, 'Leather Belt',      '/images/demo/storefronts/LeatherClub/leather-belt.jpeg',      'Accessories',  0.250, 'Classic leather belt with a metal buckle.',                 290.00,   12, true),

  -- Store 9: Cotton Home (pid 33 to 36)
(9, 'Printed Cap',       '/images/demo/storefronts/CottonHome/printed-cap.jpeg',        'Clothing',     0.100, 'Cotton cap with custom printed lettering.',                 140.00,   85, true),
(9, 'Embroidered Towel', '/images/demo/storefronts/CottonHome/embroidered-towel.jpeg',  'Home',         0.600, 'Soft cotton bath towel with embroidered initials.',         320.00,   40, true),
(9, 'Table Runner',      '/images/demo/storefronts/CottonHome/table-runner.jpeg',       'Home',         0.300, 'Linen table runner with a floral pattern.',                 260.00,   33, true),
(9, 'Shoulder Bag',      '/images/demo/storefronts/CottonHome/shoulder-bag.jpeg',       'Accessories',  0.350, 'Canvas shoulder bag with stitched patterns.',               410.00,   20, true),

  -- Store 10: Gift Box (pid 37 to 40)
(10, 'Wood Plaque',      '/images/demo/storefronts/GiftBox/wood-plaque.jpeg',           'Gifts',        0.500, 'Wood plaque with a custom engraved message.',               190.00,   60, true),
(10, 'Acrylic Sign',     '/images/demo/storefronts/GiftBox/acrylic-sign.jpeg',          'Gifts',        0.300, 'Clear acrylic sign for a desk or door.',                    230.00,   45, true),
(10, 'Photo Frame',      '/images/demo/storefronts/GiftBox/photo-frame.jpeg',           'Gifts',        0.400, 'Engraved wooden photo frame, 15x20 cm.',                    175.00,   70, true),
(10, 'Gift Box',         '/images/demo/storefronts/GiftBox/gift-box-.jpeg',             'Gifts',        1.500, 'Gift box with a plaque, mug and notebook.',                 450.00,   15, true),

  -- Store 11: Party Shop (pid 41 to 44)
(11, 'Soap Set',         '/images/demo/storefronts/PartyShop/soap-set.jpeg',            'Gifts',        0.350, 'Three natural soaps in a paper gift box.',                  120.00,   90, true),
(11, 'Desk Organizer',   '/images/demo/storefronts/PartyShop/desk-organizer.jpeg',      'Office',       0.800, 'Four-compartment wooden desk organizer.',                   210.00,   38, true),
(11, 'LED Lantern',      '/images/demo/storefronts/PartyShop/led-lantern.jpeg',         'Decor',        0.500, 'Hanging lantern with warm LED lights.',                     160.00,   55, true),
(11, 'Water Bottle',     '/images/demo/storefronts/PartyShop/water-bottle.jpeg',        'Kitchen',      0.400, 'Insulated 750 ml water bottle. Discontinued.',              250.00,    0, false),

  -- Store 12: Nike (pid 45 to 48)
(12, 'Cotton Hoodie',    '/images/demo/storefronts/Nike/cotton-hoodie.jpeg',            'Clothing',     0.650, 'Heavy cotton hoodie with a front print.',                   560.00,   40, true),
(12, 'Retro Tee',        '/images/demo/storefronts/Nike/retro-tee.jpeg',                'Clothing',     0.220, 'Washed cotton T-shirt with a retro print.',                 240.00,   95, true),
(12, 'Graphic Tee',      '/images/demo/storefronts/Nike/graphic-tee.jpeg',              'Clothing',     0.220, 'Cotton T-shirt with a black ink graphic.',                  260.00,   70, true),
(12, 'Canvas Bag',       '/images/demo/storefronts/Nike/canvas-bag.jpeg',               'Accessories',  0.200, 'Everyday cotton tote bag with a city print.',               120.00,   80, true);

-- ============================================================================
-- 3. Workshops (workshop_id 1 to 10), Equipment (eid 1 to 28) & Capabilities
-- ============================================================================

INSERT INTO workshops (owner_id, wname, image_url, street, city, governorate, open_time, close_time, working_days)
VALUES
  (2, 'Fathy Laser and CNC',         '/images/demo/workshops/fathy-laser-and-cnc.jpeg',         '18 El Sahel St',            'Shubra',          'Cairo',      '09:00:00', '17:00:00', 'Sat-Thu'),
  (2, 'Fathy Textile Corner',        '/images/demo/workshops/fathy-textile-corner.jpeg',        '5 Makram Ebeid St',         'Nasr City',       'Cairo',      '09:00:00', '17:00:00', 'Sat-Thu'),
  (3, 'Mansour Makers Space',        '/images/demo/workshops/mansour-makers-space.jpeg',        '12 Road 233',               'Maadi',           'Cairo',      '09:00:00', '17:00:00', 'Sun-Thu'),
  (4, 'El-Sayed Wood and Metal',     '/images/demo/workshops/el-sayed-wood-and-metal.jpeg',     'Industrial Zone 3',         '6th of October',  'Giza',       '09:00:00', '17:00:00', 'Sat-Thu'),
  (5, 'Farouk Print House',          '/images/demo/workshops/farouk-print-house.jpeg',          '40 Smouha Axis',            'Smouha',          'Alexandria', '09:00:00', '17:00:00', 'Sun-Thu'),
  (6, 'Abdelrahman Ceramics Studio', '/images/demo/workshops/abdelrahman-ceramics-studio.jpeg', '7 El Gomhoreya St',         'Mansoura',        'Dakahlia',   '09:00:00', '17:00:00', 'Sat-Wed'),
  (7, 'Helmy 3D and Prototyping',    '/images/demo/workshops/helmy-3d-and-prototyping.jpeg',    '23 Tahrir St',              'Dokki',           'Giza',       '09:00:00', '17:00:00', 'Sun-Thu'),
  (8, 'Shawky Industrial Workshop',  '/images/demo/workshops/shawky-industrial-workshop.jpeg',  'Block 14, Industrial Area', '10th of Ramadan', 'Sharqia',    '09:00:00', '17:00:00', 'Sat-Thu'),
  (9, 'Gaber Sewing Atelier',        '/images/demo/workshops/gaber-sewing-atelier.jpeg',        '15 El Bahr St',             'Tanta',           'Gharbia',    '09:00:00', '17:00:00', 'Sat-Thu'),
  (7, 'Assiut Craft Hub',            '/images/demo/workshops/assiut-craft-hub.jpeg',            '9 El Walideya St',          'Assiut',          'Assiut',     '09:00:00', '17:00:00', 'Sat-Wed');
  
INSERT INTO equipment (workshop_id, type_id, model, description, condition, renting_price_per_hour, minimum_time_slot, operational_status)
VALUES
  (1,  (SELECT type_id FROM equipment_types WHERE type_name = 'Laser Cutter'),       'Thunder Laser Nova 51',    '80W CO2 laser, 1300x900 mm bed.',                  'good', 180.00,  60, 'operational'),
  (1,  (SELECT type_id FROM equipment_types WHERE type_name = 'Laser Cutter'),       'Omtech 60W CO2',           '60W CO2 laser with a rotary attachment.',          'good', 150.00,  60, 'operational'),
  (1,  (SELECT type_id FROM equipment_types WHERE type_name = 'CNC Router'),         'Shapeoko Pro',             '1200x800 mm bed, 1.5 kW spindle.',                 'new',  220.00, 120, 'operational'),
  (2,  (SELECT type_id FROM equipment_types WHERE type_name = 'Sewing Machine'),     'Juki DDL-8700',            'Industrial straight stitch machine.',              'good',  60.00,  60, 'operational'),
  (2,  (SELECT type_id FROM equipment_types WHERE type_name = 'Embroidery Machine'), 'Brother PR1055X',          '10-needle embroidery machine.',                    'new',   90.00,  60, 'operational'),
  (3,  (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'),         'Prusa MK4',                'FDM printer, 250x210x220 mm.',                     'new',   70.00,  60, 'operational'),
  (3,  (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'),         'Creality K1 Max',          'Fast FDM printer, enclosed.',                      'good',  55.00,  60, 'operational'),
  (3,  (SELECT type_id FROM equipment_types WHERE type_name = 'Vinyl Cutter'),       'Roland GS-24',             '24 inch vinyl cutter with contour cutting.',       'good',  65.00,  60, 'operational'),
  (3,  (SELECT type_id FROM equipment_types WHERE type_name = 'UV Printer'),         'Mimaki UJF-3042',          'Flatbed UV printer, 300x420 mm.',                  'fair', 260.00, 120, 'operational'),
  (4,  (SELECT type_id FROM equipment_types WHERE type_name = 'CNC Router'),         'Tormach 440',              'CNC mill for aluminium and hardwood.',             'good', 240.00, 120, 'operational'),
  (4,  (SELECT type_id FROM equipment_types WHERE type_name = 'Lathe'),              'Jet 1440VS',               'Variable speed lathe, 1 m bed.',                   'good', 110.00,  60, 'operational'),
  (4,  (SELECT type_id FROM equipment_types WHERE type_name = 'Laser Cutter'),       'Trotec Speedy 300',        '80W laser for leather and glass.',                 'new',  210.00,  60, 'operational'),
  (5,  (SELECT type_id FROM equipment_types WHERE type_name = 'Screen Printer'),     'Riley Hopkins 4-Color',    'Four-colour, one-station press.',                  'good',  95.00,  60, 'operational'),
  (5,  (SELECT type_id FROM equipment_types WHERE type_name = 'Heat Press'),         'Hotronix Fusion',          '40x50 cm clamshell heat press.',                   'good',  45.00,  60, 'operational'),
  (5,  (SELECT type_id FROM equipment_types WHERE type_name = 'Heat Press'),         'Cap and Mug Press',        'Combo press for caps and mugs.',                   'fair',  40.00,  60, 'operational'),
  (5,  (SELECT type_id FROM equipment_types WHERE type_name = 'UV Printer'),         'Roland LEF2-200',          'Flatbed UV printer with white ink.',               'good', 280.00, 120, 'operational'),
  (6,  (SELECT type_id FROM equipment_types WHERE type_name = 'Pottery Kiln'),       'Skutt KM-1027',            'Electric kiln, 80 litres.',                        'good', 130.00, 120, 'operational'),
  (6,  (SELECT type_id FROM equipment_types WHERE type_name = 'Pottery Kiln'),       'Nabertherm L9',            'Electric kiln, 90 litres, programmable.',          'new',  150.00, 120, 'operational'),
  (7,  (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'),         'Formlabs Form 3',          'Resin printer for high detail parts.',             'new',  120.00,  60, 'operational'),
  (7,  (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'),         'Bambu X1 Carbon',          'Fast multi-material FDM printer.',                 'new',   85.00,  60, 'operational'),
  (7,  (SELECT type_id FROM equipment_types WHERE type_name = 'Laser Cutter'),       'xTool P2 55W',             '55W CO2 laser, enclosed.',                         'fair', 120.00,  60, 'operational'),
  (8,  (SELECT type_id FROM equipment_types WHERE type_name = 'Injection Moulder'),  'Arburg Allrounder 270',    'Injection moulding press, 35 tonnes.',             'good', 350.00, 120, 'operational'),
  (8,  (SELECT type_id FROM equipment_types WHERE type_name = 'Lathe'),              'Pinacho S-90',             'Metal lathe. Under repair.',                       'fair',  95.00,  60, 'maintenance'),
  (9,  (SELECT type_id FROM equipment_types WHERE type_name = 'Sewing Machine'),     'Brother S-7300A',          'Home and light industrial sewing machine.',        'good',  50.00,  60, 'operational'),
  (9,  (SELECT type_id FROM equipment_types WHERE type_name = 'Sewing Machine'),     'Pfaff 1245 Heavy Duty',    'Heavy-duty walking foot machine.',                 'good',  70.00,  60, 'operational'),
  (9,  (SELECT type_id FROM equipment_types WHERE type_name = 'Embroidery Machine'), 'Tajima TEJT-C1501',        'Single-head embroidery machine. Out of service.',  'good', 130.00,  60, 'out_of_service'),
  (10, (SELECT type_id FROM equipment_types WHERE type_name = 'Laser Cutter'),       'Epilog Zing 24',           '40W laser, 600x400 mm bed.',                       'good', 140.00,  60, 'operational'),
  (10, (SELECT type_id FROM equipment_types WHERE type_name = 'Vinyl Cutter'),       'Silhouette Cameo 4 Pro',   'Small-format vinyl and paper cutter.',             'good',  35.00,  60, 'operational');

INSERT INTO equipment_capabilities (eid, capability_id, units_per_hour)
VALUES
  (1,  (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Acrylic'),       30),
  (1,  (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Plywood'),       40),
  (2,  (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Plywood'),       35),
  (2,  (SELECT capability_id FROM capabilities WHERE operation = 'Laser Engraving'    AND material = 'Wood'),          50),
  (3,  (SELECT capability_id FROM capabilities WHERE operation = 'CNC Routing'        AND material = 'MDF'),           12),
  (3,  (SELECT capability_id FROM capabilities WHERE operation = 'CNC Routing'        AND material = 'Hardwood'),       6),
  (4,  (SELECT capability_id FROM capabilities WHERE operation = 'Stitching'          AND material = 'Cotton'),        25),
  (4,  (SELECT capability_id FROM capabilities WHERE operation = 'Stitching'          AND material = 'Denim'),         15),
  (5,  (SELECT capability_id FROM capabilities WHERE operation = 'Embroidery'         AND material = 'Cotton'),        20),
  (6,  (SELECT capability_id FROM capabilities WHERE operation = '3D Printing'        AND material = 'PLA'),            8),
  (7,  (SELECT capability_id FROM capabilities WHERE operation = '3D Printing'        AND material = 'PLA'),           10),
  (8,  (SELECT capability_id FROM capabilities WHERE operation = 'Vinyl Cutting'      AND material = 'Vinyl'),         40),
  (9,  (SELECT capability_id FROM capabilities WHERE operation = 'UV Printing'        AND material = 'Acrylic'),       15),
  (10, (SELECT capability_id FROM capabilities WHERE operation = 'CNC Routing'        AND material = 'Aluminium'),      5),
  (10, (SELECT capability_id FROM capabilities WHERE operation = 'CNC Routing'        AND material = 'Hardwood'),       7),
  (11, (SELECT capability_id FROM capabilities WHERE operation = 'Turning'            AND material = 'Wood'),           6),
  (11, (SELECT capability_id FROM capabilities WHERE operation = 'Turning'            AND material = 'Steel'),          3),
  (12, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Leather'),       25),
  (12, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Engraving'    AND material = 'Glass'),         20),
  (13, (SELECT capability_id FROM capabilities WHERE operation = 'Screen Printing'    AND material = 'Cotton'),        60),
  (13, (SELECT capability_id FROM capabilities WHERE operation = 'Screen Printing'    AND material = 'Paper'),        120),
  (14, (SELECT capability_id FROM capabilities WHERE operation = 'Heat Transfer'      AND material = 'Cotton'),        40),
  (15, (SELECT capability_id FROM capabilities WHERE operation = 'Heat Transfer'      AND material = 'Ceramic'),       30),
  (16, (SELECT capability_id FROM capabilities WHERE operation = 'UV Printing'        AND material = 'Acrylic'),       18),
  (17, (SELECT capability_id FROM capabilities WHERE operation = 'Ceramic Firing'     AND material = 'Clay'),          10),
  (18, (SELECT capability_id FROM capabilities WHERE operation = 'Ceramic Firing'     AND material = 'Clay'),          14),
  (19, (SELECT capability_id FROM capabilities WHERE operation = '3D Printing'        AND material = 'Resin'),          5),
  (20, (SELECT capability_id FROM capabilities WHERE operation = '3D Printing'        AND material = 'PLA'),           12),
  (21, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Acrylic'),       22),
  (21, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Plywood'),       28),
  (22, (SELECT capability_id FROM capabilities WHERE operation = 'Injection Moulding' AND material = 'Polypropylene'),400),
  (23, (SELECT capability_id FROM capabilities WHERE operation = 'Turning'            AND material = 'Steel'),          2),
  (24, (SELECT capability_id FROM capabilities WHERE operation = 'Stitching'          AND material = 'Cotton'),        22),
  (25, (SELECT capability_id FROM capabilities WHERE operation = 'Stitching'          AND material = 'Leather'),       10),
  (25, (SELECT capability_id FROM capabilities WHERE operation = 'Stitching'          AND material = 'Denim'),         14),
  (26, (SELECT capability_id FROM capabilities WHERE operation = 'Embroidery'         AND material = 'Cotton'),        35),
  (27, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Engraving'    AND material = 'Wood'),          45),
  (27, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting'      AND material = 'Plywood'),       30),
  (28, (SELECT capability_id FROM capabilities WHERE operation = 'Vinyl Cutting'      AND material = 'Vinyl'),         25);

-- ============================================================================
-- 4. Requests (request_id 1 to 24) & Offers (offer_id 1 to 31)
-- ============================================================================

INSERT INTO requests (business_owner_id, type_id, capability_id, request_purpose, equipment_name, description, quantity, unit, max_budget_per_hour, desired_start, desired_end, status, created_at)
VALUES
  -- Fulfilled requests (request_id 1 to 8)
  (10, (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'), NULL, 'equipment', '3D printer for Lego blocks', 'Need to print 300 Lego blocks for our toy store.', NULL, NULL, 120.00,
       CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '28 days'),
  (11, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Stitching' AND material = 'Denim'), 'production', NULL, 'Stitch pockets and hems for a run of 400 jeans.', 400, 'pieces', 70.00,
       CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '28 days'),
  (12, (SELECT type_id FROM equipment_types WHERE type_name = 'CNC Router'), NULL, 'equipment', 'CNC router for hardwood panels', 'Cutting oak panels for a custom shelving order.', NULL, NULL, 220.00,
       CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '19 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (13, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Screen Printing' AND material = 'Cotton'), 'production', NULL, 'Print a four-colour design on 600 cotton T-shirts.', 600, 'T-shirts', 100.00,
       CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '28 days'),
  (14, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Ceramic Firing' AND material = 'Clay'), 'production', NULL, 'Fire 150 glazed mugs in one kiln session.', 150, 'mugs', 140.00,
       CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '28 days'),
  (16, NULL, (SELECT capability_id FROM capabilities WHERE operation = '3D Printing' AND material = 'PLA'), 'production', NULL, 'Print 50 desk stands in PLA.', 50, 'pieces', 90.00,
       CURRENT_DATE + INTERVAL '4 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '4 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '4 days'),
  (17, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting' AND material = 'Leather'), 'production', NULL, 'Cut 200 leather wallet blanks.', 200, 'pieces', 200.00,
       CURRENT_DATE + INTERVAL '8 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '8 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '3 days'),
  (19, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Engraving' AND material = 'Wood'), 'production', NULL, 'Engrave 120 wooden name plaques.', 120, 'plaques', 140.00,
       CURRENT_DATE + INTERVAL '6 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '6 days' + INTERVAL '17 hours', 'fulfilled', CURRENT_TIMESTAMP - INTERVAL '3 days'),

  -- Closed requests (request_id 9 to 12)
  (15, (SELECT type_id FROM equipment_types WHERE type_name = 'Injection Moulder'), NULL, 'equipment', 'Injection moulder for prototype parts', 'Small test run of 200 polypropylene parts.', NULL, NULL, 300.00,
       CURRENT_DATE - INTERVAL '6 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '5 days' + INTERVAL '17 hours', 'closed', CURRENT_TIMESTAMP - INTERVAL '14 days'),
  (18, (SELECT type_id FROM equipment_types WHERE type_name = 'Embroidery Machine'), NULL, 'equipment', 'Embroidery machine for school logos', 'Logo embroidery on 80 uniforms.', NULL, NULL, 110.00,
       CURRENT_DATE - INTERVAL '4 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '3 days' + INTERVAL '17 hours', 'closed', CURRENT_TIMESTAMP - INTERVAL '12 days'),
  (11, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Heat Transfer' AND material = 'Cotton'), 'production', NULL, 'Heat-press logos on 300 shirts.', 300, 'shirts', 60.00,
       CURRENT_DATE - INTERVAL '3 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '2 days' + INTERVAL '17 hours', 'closed', CURRENT_TIMESTAMP - INTERVAL '11 days'),
  (12, (SELECT type_id FROM equipment_types WHERE type_name = 'Lathe'), NULL, 'equipment', 'Lathe for wooden table legs', 'Turn 40 table legs.', NULL, NULL, 120.00,
       CURRENT_DATE - INTERVAL '2 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '1 day' + INTERVAL '17 hours', 'closed', CURRENT_TIMESTAMP - INTERVAL '10 days'),

  -- Open requests (request_id 13 to 24)
  (10, (SELECT type_id FROM equipment_types WHERE type_name = '3D Printer'), NULL, 'equipment', '3D printer for toy robots', 'Print 100 toy robot parts in PLA.', NULL, NULL, 120.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (11, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Embroidery' AND material = 'Cotton'), 'production', NULL, 'Embroider logos on 250 polo shirts.', 250, 'polo shirts', 120.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (12, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'CNC Routing' AND material = 'MDF'), 'production', NULL, 'Route 40 MDF wall panels.', 40, 'panels', 250.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (13, (SELECT type_id FROM equipment_types WHERE type_name = 'Vinyl Cutter'), NULL, 'equipment', 'Vinyl cutter for sticker sheets', 'Cut 500 custom stickers.', NULL, NULL, 70.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (14, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Ceramic Firing' AND material = 'Clay'), 'production', NULL, 'Fire 80 glazed bowls.', 80, 'bowls', 160.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (15, (SELECT type_id FROM equipment_types WHERE type_name = 'Lathe'), NULL, 'equipment', 'Lathe for wooden candle holders', 'Turn 60 wooden candle holders.', NULL, NULL, 130.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (16, NULL, (SELECT capability_id FROM capabilities WHERE operation = '3D Printing' AND material = 'Resin'), 'production', NULL, 'Print 30 resin toy figures.', 30, 'figures', 130.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (17, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Stitching' AND material = 'Leather'), 'production', NULL, 'Stitch 100 leather bags.', 100, 'bags', 90.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (18, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Embroidery' AND material = 'Cotton'), 'production', NULL, 'Embroider 500 towels.', 500, 'towels', 140.00,
       CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '15 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (19, (SELECT type_id FROM equipment_types WHERE type_name = 'Heat Press'), NULL, 'equipment', 'Heat press for mug printing', 'Press designs on 200 mugs.', NULL, NULL, 50.00,
       CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (10, NULL, (SELECT capability_id FROM capabilities WHERE operation = 'Laser Cutting' AND material = 'Plywood'), 'production', NULL, 'Cut 300 plywood party decorations.', 300, 'pieces', 160.00,
       CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '14 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (11, (SELECT type_id FROM equipment_types WHERE type_name = 'Sewing Machine'), NULL, 'equipment', 'Sewing machine for sample garments', 'Two days to make sample garments.', NULL, NULL, 65.00,
       CURRENT_DATE + INTERVAL '14 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '16 days' + INTERVAL '17 hours', 'open', CURRENT_TIMESTAMP - INTERVAL '1 day');

INSERT INTO offers (request_id, eid, proposed_start, proposed_end, proposed_price_per_hour, message, status, created_at)
VALUES
  -- Offers on fulfilled requests (offer_id 1 to 14)
  (1,   6, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  65.00, 'Available that day, calibrated bed and fresh filament.', 'accepted',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (1,   7, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  80.00, 'Higher rate, multi-colour spool included.',             'rejected',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (2,  25, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  60.00, 'Heavy-duty machine, ideal for denim.',                    'accepted',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (2,   4, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  55.00, 'Lighter machine, slower on thick denim.',                 'rejected',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (3,  10, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '19 days' + INTERVAL '13 hours', 200.00, 'Handles oak up to 50 mm thick.',                          'accepted',  CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (3,   3, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '19 days' + INTERVAL '13 hours', 190.00, 'Smaller bed, may need two passes.',                       'rejected',  CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (4,  13, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  85.00, 'Four-colour press with fast drying.',                     'accepted',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (5,  18, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '13 hours', 135.00, 'A full kiln load fits 150 mugs.',                         'accepted',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (5,  17, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '13 hours', 125.00, 'Smaller kiln, would need two loads.',                     'rejected',  CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (6,  20, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '11 hours',  80.00, 'Fast printer, ready within one day.',                     'accepted',  CURRENT_TIMESTAMP - INTERVAL '3 days'),
  (6,   6, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '11 hours',  65.00, 'Slower, but cheaper.',                                    'rejected',  CURRENT_TIMESTAMP - INTERVAL '3 days'),
  (7,  12, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '11 hours', 195.00, 'Clean leather cuts with no scorching.',                   'accepted',  CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (8,   2, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '11 hours', 135.00, 'Fine detail on wood engraving.',                          'accepted',  CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (8,  27, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '11 hours', 130.00, 'Smaller bed, one plaque at a time.',                      'rejected',  CURRENT_TIMESTAMP - INTERVAL '2 days'),

  -- Withdrawn offers on closed requests (offer_id 15 to 16)
  (10,  5, CURRENT_DATE - INTERVAL '3 days'  + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '3 days'  + INTERVAL '11 hours',  95.00, 'Withdrawn, the machine was needed for another job.',      'withdrawn', CURRENT_TIMESTAMP - INTERVAL '10 days'),
  (11, 14, CURRENT_DATE - INTERVAL '2 days'  + INTERVAL '9 hours', CURRENT_DATE - INTERVAL '2 days'  + INTERVAL '11 hours',  55.00, 'Withdrawn after the request was closed.',                 'withdrawn', CURRENT_TIMESTAMP - INTERVAL '9 days'),

  -- Pending offers on open requests (offer_id 17 to 31)
  (13,  6, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  65.00, 'High precision PLA printing for toy joints.',             'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (13,  7, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  50.00, 'Fast enclosed FDM printer.',                              'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (14,  5, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours',  85.00, 'Ten-needle machine, fast embroidery.',                    'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (15,  3, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 210.00, 'Large bed, MDF cuts cleanly.',                            'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (16,  8, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  60.00, 'Precise contour cutting.',                                'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (16, 28, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  35.00, 'Budget option for smaller sheets.',                       'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (17, 17, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 120.00, 'Programmable firing schedule.',                           'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (18, 11, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 105.00, 'Variable speed lathe, 1 m bed.',                          'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (19, 19, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 115.00, 'High-detail resin printing.',                             'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (20, 25, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  65.00, 'Handles thick leather.',                                  'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (22, 14, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  42.00, 'Flat press with even pressure.',                          'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (22, 15, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours',  38.00, 'Made for mugs and caps.',                                 'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (23,  2, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 130.00, 'Rotary attachment available.',                            'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (23, 27, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 125.00, 'Fast cutting on 4 mm plywood.',                           'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (23, 21, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 115.00, 'Lowest rate, enclosed machine.',                          'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day');

-- ============================================================================
-- 5. Bookings (booking_id 1 to 35) & Availability Slots
-- ============================================================================

INSERT INTO bookings (business_owner_id, eid, offer_id, start_time, end_time, price_per_hour, status, created_at)
VALUES
  -- Completed direct bookings (booking_id 1 to 19)
  (10,  6, NULL, CURRENT_DATE - INTERVAL '18 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '18 days' + INTERVAL '11 hours',  70.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '22 days'),
  (10,  7, NULL, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '15 days' + INTERVAL '11 hours',  55.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '19 days'),
  (11,  4, NULL, CURRENT_DATE - INTERVAL '17 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '17 days' + INTERVAL '11 hours',  60.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '21 days'),
  (11,  5, NULL, CURRENT_DATE - INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '12 days' + INTERVAL '12 hours',  90.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '16 days'),
  (12,  3, NULL, CURRENT_DATE - INTERVAL '16 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '16 days' + INTERVAL '13 hours', 220.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '20 days'),
  (12, 10, NULL, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '10 days' + INTERVAL '15 hours', 240.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '14 days'),
  (13, 13, NULL, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '14 days' + INTERVAL '11 hours',  95.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '18 days'),
  (13, 14, NULL, CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '15 hours',  45.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '13 days'),
  (14, 17, NULL, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '13 days' + INTERVAL '13 hours', 130.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '17 days'),
  (14, 18, NULL, CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '15 hours', 150.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '12 days'),
  (15, 11, NULL, CURRENT_DATE - INTERVAL '11 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '11 days' + INTERVAL '11 hours', 110.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '15 days'),
  (15,  3, NULL, CURRENT_DATE - INTERVAL '7 days'  + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '7 days'  + INTERVAL '15 hours', 220.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '11 days'),
  (16,  6, NULL, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '19 days' + INTERVAL '11 hours',  70.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '23 days'),
  (16,  7, NULL, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '14 days' + INTERVAL '11 hours',  55.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '18 days'),
  (16, 20, NULL, CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '12 hours',  85.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '10 days'),
  (17, 12, NULL, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '15 days' + INTERVAL '11 hours', 210.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '19 days'),
  (17, 25, NULL, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '10 days' + INTERVAL '11 hours',  70.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '14 days'),
  (18,  5, NULL, CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '11 hours',  90.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '9 days'),
  (19, 27, NULL, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '13 days' + INTERVAL '11 hours', 140.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '17 days'),

  -- Completed offer-based bookings (booking_id 20 to 24)
  (10,  6,    1, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  65.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (11, 25,    3, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  60.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (12, 10,    5, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '19 days' + INTERVAL '13 hours', 200.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '25 days'),
  (13, 13,    7, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours',  85.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (14, 18,    8, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '13 hours', 135.00, 'completed', CURRENT_TIMESTAMP - INTERVAL '26 days'),

  -- Accepted upcoming bookings (booking_id 25 to 28)
  (10,  6, NULL, CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '11 hours',  70.00, 'accepted',  CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (16, 20,   10, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '11 hours',  80.00, 'accepted',  CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (17, 12,   12, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '11 hours', 195.00, 'accepted',  CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (19,  2,   13, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '11 hours', 135.00, 'accepted',  CURRENT_TIMESTAMP - INTERVAL '1 day'),

  -- Pending upcoming bookings (booking_id 29 to 31)
  (11,  5, NULL, CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '11 hours',  90.00, 'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (14, 17, NULL, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '11 hours', 130.00, 'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),
  (15, 10, NULL, CURRENT_DATE + INTERVAL '9 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '9 days'  + INTERVAL '11 hours', 240.00, 'pending',   CURRENT_TIMESTAMP - INTERVAL '1 day'),

  -- Rejected bookings (booking_id 32 to 33)
  (12,  3, NULL, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '11 hours', 220.00, 'rejected',  CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (10,  7, NULL, CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '11 hours',  55.00, 'rejected',  CURRENT_TIMESTAMP - INTERVAL '2 days'),

  -- Cancelled bookings (booking_id 34 to 35)
  (13, 14, NULL, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '11 hours',  45.00, 'cancelled', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  (17,  4, NULL, CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '11 hours',  60.00, 'cancelled', CURRENT_TIMESTAMP - INTERVAL '2 days');

-- Booked slots matching active, pending, and completed bookings (booking_id 1 to 31)
INSERT INTO availability_slots (eid, booking_id, start_time, end_time, status)
VALUES
  (6,   1, CURRENT_DATE - INTERVAL '18 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '18 days' + INTERVAL '10 hours', 'booked'),
  (6,   1, CURRENT_DATE - INTERVAL '18 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '18 days' + INTERVAL '11 hours', 'booked'),
  (7,   2, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '15 days' + INTERVAL '10 hours', 'booked'),
  (7,   2, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '15 days' + INTERVAL '11 hours', 'booked'),
  (4,   3, CURRENT_DATE - INTERVAL '17 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '17 days' + INTERVAL '10 hours', 'booked'),
  (4,   3, CURRENT_DATE - INTERVAL '17 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '17 days' + INTERVAL '11 hours', 'booked'),
  (5,   4, CURRENT_DATE - INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '12 days' + INTERVAL '11 hours', 'booked'),
  (5,   4, CURRENT_DATE - INTERVAL '12 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '12 days' + INTERVAL '12 hours', 'booked'),
  (3,   5, CURRENT_DATE - INTERVAL '16 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '16 days' + INTERVAL '11 hours', 'booked'),
  (3,   5, CURRENT_DATE - INTERVAL '16 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '16 days' + INTERVAL '13 hours', 'booked'),
  (10,  6, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '10 days' + INTERVAL '13 hours', 'booked'),
  (10,  6, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '10 days' + INTERVAL '15 hours', 'booked'),
  (13,  7, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '14 days' + INTERVAL '10 hours', 'booked'),
  (13,  7, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '14 days' + INTERVAL '11 hours', 'booked'),
  (14,  8, CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '14 hours', 'booked'),
  (14,  8, CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '14 hours', CURRENT_DATE - INTERVAL '9 days'  + INTERVAL '15 hours', 'booked'),
  (17,  9, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '13 days' + INTERVAL '11 hours', 'booked'),
  (17,  9, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '13 days' + INTERVAL '13 hours', 'booked'),
  (18, 10, CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '13 hours', 'booked'),
  (18, 10, CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '8 days'  + INTERVAL '15 hours', 'booked'),
  (11, 11, CURRENT_DATE - INTERVAL '11 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '11 days' + INTERVAL '10 hours', 'booked'),
  (11, 11, CURRENT_DATE - INTERVAL '11 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '11 days' + INTERVAL '11 hours', 'booked'),
  (3,  12, CURRENT_DATE - INTERVAL '7 days'  + INTERVAL '13 hours', CURRENT_DATE - INTERVAL '7 days'  + INTERVAL '15 hours', 'booked'),
  (6,  13, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '19 days' + INTERVAL '10 hours', 'booked'),
  (6,  13, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '19 days' + INTERVAL '11 hours', 'booked'),
  (7,  14, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '14 days' + INTERVAL '10 hours', 'booked'),
  (7,  14, CURRENT_DATE - INTERVAL '14 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '14 days' + INTERVAL '11 hours', 'booked'),
  (20, 15, CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '11 hours', 'booked'),
  (20, 15, CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '6 days'  + INTERVAL '12 hours', 'booked'),
  (12, 16, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '15 days' + INTERVAL '10 hours', 'booked'),
  (12, 16, CURRENT_DATE - INTERVAL '15 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '15 days' + INTERVAL '11 hours', 'booked'),
  (25, 17, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '10 days' + INTERVAL '10 hours', 'booked'),
  (25, 17, CURRENT_DATE - INTERVAL '10 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '10 days' + INTERVAL '11 hours', 'booked'),
  (5,  18, CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '10 hours', 'booked'),
  (5,  18, CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '5 days'  + INTERVAL '11 hours', 'booked'),
  (27, 19, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '13 days' + INTERVAL '10 hours', 'booked'),
  (27, 19, CURRENT_DATE - INTERVAL '13 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '13 days' + INTERVAL '11 hours', 'booked'),
  (6,  20, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', 'booked'),
  (6,  20, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours', 'booked'),
  (25, 21, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', 'booked'),
  (25, 21, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours', 'booked'),
  (10, 22, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '19 days' + INTERVAL '11 hours', 'booked'),
  (10, 22, CURRENT_DATE - INTERVAL '19 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '19 days' + INTERVAL '13 hours', 'booked'),
  (13, 23, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', 'booked'),
  (13, 23, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '10 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours', 'booked'),
  (18, 24, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '9 hours',  CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours', 'booked'),
  (18, 24, CURRENT_DATE - INTERVAL '20 days' + INTERVAL '11 hours', CURRENT_DATE - INTERVAL '20 days' + INTERVAL '13 hours', 'booked'),
  (6,  25, CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '10 hours', 'booked'),
  (6,  25, CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '3 days'  + INTERVAL '11 hours', 'booked'),
  (20, 26, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '10 hours', 'booked'),
  (20, 26, CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '4 days'  + INTERVAL '11 hours', 'booked'),
  (12, 27, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '10 hours', 'booked'),
  (12, 27, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '11 hours', 'booked'),
  (2,  28, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '10 hours', 'booked'),
  (2,  28, CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '6 days'  + INTERVAL '11 hours', 'booked'),
  (5,  29, CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '10 hours', 'booked'),
  (5,  29, CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '7 days'  + INTERVAL '11 hours', 'booked'),
  (17, 30, CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '8 days'  + INTERVAL '11 hours', 'booked'),
  (10, 31, CURRENT_DATE + INTERVAL '9 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '9 days'  + INTERVAL '11 hours', 'booked');

-- Future available slots for live booking tests & accepting pending offers
INSERT INTO availability_slots (eid, booking_id, start_time, end_time, status)
VALUES
  -- Day +2 open slots across all operational equipment
  (1,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (1,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (2,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (2,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (3,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (4,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (4,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (5,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (6,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (6,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (7,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (8,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (9,  NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (10, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (11, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (12, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (13, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (14, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (15, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (16, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (17, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (18, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (19, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (20, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (21, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (22, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '11 hours', 'available'),
  (24, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (25, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (27, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),
  (28, NULL, CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '2 days'  + INTERVAL '10 hours', 'available'),

  -- Day +12 and Day +13 slots covering all pending offers (offer_id 17 to 31)
  (6,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (6,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (7,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (7,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (3,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (8,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (8,  NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (28, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (28, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (11, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (11, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (19, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (19, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (25, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (25, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (14, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (14, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (15, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', 'available'),
  (15, NULL, CURRENT_DATE + INTERVAL '12 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '12 days' + INTERVAL '11 hours', 'available'),
  (5,  NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', 'available'),
  (5,  NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 'available'),
  (17, NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 'available'),
  (2,  NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', 'available'),
  (2,  NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 'available'),
  (27, NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', 'available'),
  (27, NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 'available'),
  (21, NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '9 hours',  CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', 'available'),
  (21, NULL, CURRENT_DATE + INTERVAL '13 days' + INTERVAL '10 hours', CURRENT_DATE + INTERVAL '13 days' + INTERVAL '11 hours', 'available');

-- ============================================================================
-- 6. Product Orders (order_id 1 to 25) & Order Items
-- ============================================================================

INSERT INTO product_orders (buyer_id, order_date, status, delivered_at)
VALUES
  -- Delivered orders (order_id 1 to 14)
  (20, CURRENT_TIMESTAMP - INTERVAL '40 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '36 days'),
  (21, CURRENT_TIMESTAMP - INTERVAL '38 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '34 days'),
  (22, CURRENT_TIMESTAMP - INTERVAL '36 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '32 days'),
  (23, CURRENT_TIMESTAMP - INTERVAL '35 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '31 days'),
  (24, CURRENT_TIMESTAMP - INTERVAL '33 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '29 days'),
  (25, CURRENT_TIMESTAMP - INTERVAL '31 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '27 days'),
  (26, CURRENT_TIMESTAMP - INTERVAL '30 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '26 days'),
  (27, CURRENT_TIMESTAMP - INTERVAL '28 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '24 days'),
  (28, CURRENT_TIMESTAMP - INTERVAL '27 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '23 days'),
  (29, CURRENT_TIMESTAMP - INTERVAL '25 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '21 days'),
  (30, CURRENT_TIMESTAMP - INTERVAL '24 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '20 days'),
  (31, CURRENT_TIMESTAMP - INTERVAL '22 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '18 days'),
  (32, CURRENT_TIMESTAMP - INTERVAL '21 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '17 days'),
  (33, CURRENT_TIMESTAMP - INTERVAL '20 days', 'delivered', CURRENT_TIMESTAMP - INTERVAL '16 days'),

  -- Shipped orders (order_id 15 to 18)
  (34, CURRENT_TIMESTAMP - INTERVAL '14 days', 'shipped',   NULL),
  (35, CURRENT_TIMESTAMP - INTERVAL '12 days', 'shipped',   NULL),
  (36, CURRENT_TIMESTAMP - INTERVAL '10 days', 'shipped',   NULL),
  (37, CURRENT_TIMESTAMP - INTERVAL '9 days',  'shipped',   NULL),

  -- Paid orders (order_id 19 to 21)
  (38, CURRENT_TIMESTAMP - INTERVAL '6 days',  'paid',      NULL),
  (39, CURRENT_TIMESTAMP - INTERVAL '5 days',  'paid',      NULL),
  (40, CURRENT_TIMESTAMP - INTERVAL '4 days',  'paid',      NULL),

  -- Pending orders (order_id 22 to 23)
  (20, CURRENT_TIMESTAMP - INTERVAL '2 days',  'pending',   NULL),
  (21, CURRENT_TIMESTAMP - INTERVAL '1 day',   'pending',   NULL),

  -- Cancelled orders (order_id 24 to 25)
  (23, CURRENT_TIMESTAMP - INTERVAL '15 days', 'cancelled', NULL),
  (24, CURRENT_TIMESTAMP - INTERVAL '11 days', 'cancelled', NULL);

INSERT INTO order_items (order_id, pid, qty, unit_price)
VALUES
  (1,  3,  1, 310.00), (1,  1,  2,  35.00),
  (2,  6,  2, 290.00), (2,  13, 1,  95.00),
  (3,  9,  1, 260.00), (3,  10, 2, 120.00),
  (4,  17, 4, 110.00), (4,  20, 1, 150.00),
  (5,  25, 3,  60.00), (5,  28, 2,  55.00), (5, 27, 5, 40.00),
  (6,  29, 1, 480.00), (6,  31, 1, 230.00),
  (7,  21, 1, 340.00), (7,  24, 2, 130.00),
  (8,  15, 2, 210.00), (8,  14, 2,  85.00),
  (9,  45, 1, 560.00), (9,  46, 2, 240.00),
  (10, 34, 2, 320.00), (10, 35, 1, 260.00),
  (11, 37, 1, 190.00), (11, 39, 2, 175.00),
  (12, 18, 1, 520.00), (12, 19, 2, 190.00),
  (13, 11, 1, 650.00),
  (14, 23, 2, 275.00), (14, 22, 1, 180.00),
  (15, 36, 1, 410.00), (15, 33, 2, 140.00),
  (16, 30, 1, 350.00), (16, 32, 1, 290.00),
  (17, 38, 1, 230.00), (17, 40, 1, 450.00),
  (18, 7,  1, 780.00), (18, 5,  1, 380.00),
  (19, 4,  1, 420.00), (19, 2,  1, 240.00),
  (20, 26, 2, 220.00), (20, 27, 3,  40.00),
  (21, 47, 2, 260.00), (21, 48, 1, 120.00),
  (22, 16, 3,  70.00),
  (23, 9,  2, 260.00),
  (24, 17, 2, 110.00),
  (25, 45, 2, 560.00);

UPDATE order_items oi
SET item_status = o.status,
    delivered_at = o.delivered_at
FROM product_orders o
WHERE o.order_id = oi.order_id;

-- ============================================================================
-- 7. Payments (35 booking payments + 25 order payments = 60 rows)
-- ============================================================================

INSERT INTO payments (kind, order_id, booking_id, amount, method, status, payment_date)
VALUES
  -- Booking payments (booking_id 1 to 35)
  ('booking', NULL,  1, 140.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '22 days'),
  ('booking', NULL,  2, 110.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '19 days'),
  ('booking', NULL,  3, 120.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '21 days'),
  ('booking', NULL,  4, 180.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '16 days'),
  ('booking', NULL,  5, 880.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '20 days'),
  ('booking', NULL,  6, 960.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('booking', NULL,  7, 190.00, 'cash',   'paid',     CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('booking', NULL,  8,  90.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '13 days'),
  ('booking', NULL,  9, 520.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '17 days'),
  ('booking', NULL, 10, 600.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '12 days'),
  ('booking', NULL, 11, 220.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '15 days'),
  ('booking', NULL, 12, 440.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '11 days'),
  ('booking', NULL, 13, 140.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '23 days'),
  ('booking', NULL, 14, 110.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('booking', NULL, 15, 170.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '10 days'),
  ('booking', NULL, 16, 420.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '19 days'),
  ('booking', NULL, 17, 140.00, 'cash',   'paid',     CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('booking', NULL, 18, 180.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '9 days'),
  ('booking', NULL, 19, 280.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '17 days'),
  ('booking', NULL, 20, 130.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '26 days'),
  ('booking', NULL, 21, 120.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '26 days'),
  ('booking', NULL, 22, 800.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '25 days'),
  ('booking', NULL, 23, 170.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '26 days'),
  ('booking', NULL, 24, 540.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '26 days'),
  ('booking', NULL, 25, 140.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '2 days'),
  ('booking', NULL, 26, 160.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '2 days'),
  ('booking', NULL, 27, 390.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '1 day'),
  ('booking', NULL, 28, 270.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '1 day'),
  ('booking', NULL, 29, 180.00, 'card',   'pending',  NULL),
  ('booking', NULL, 30, 260.00, 'card',   'pending',  NULL),
  ('booking', NULL, 31, 480.00, 'wallet', 'pending',  NULL),
  ('booking', NULL, 32, 440.00, 'card',   'refunded', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  ('booking', NULL, 33, 110.00, 'card',   'refunded', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  ('booking', NULL, 34,  90.00, 'card',   'refunded', CURRENT_TIMESTAMP - INTERVAL '2 days'),
  ('booking', NULL, 35, 120.00, 'wallet', 'refunded', CURRENT_TIMESTAMP - INTERVAL '2 days'),

  -- Order payments (order_id 1 to 25)
  ('order',  1, NULL,  380.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '40 days'),
  ('order',  2, NULL,  675.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '38 days'),
  ('order',  3, NULL,  500.00, 'cash',   'paid',     CURRENT_TIMESTAMP - INTERVAL '32 days'),
  ('order',  4, NULL,  590.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '35 days'),
  ('order',  5, NULL,  490.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '33 days'),
  ('order',  6, NULL,  710.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '31 days'),
  ('order',  7, NULL,  600.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '30 days'),
  ('order',  8, NULL,  590.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '28 days'),
  ('order',  9, NULL, 1040.00, 'cash',   'paid',     CURRENT_TIMESTAMP - INTERVAL '23 days'),
  ('order', 10, NULL,  900.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '25 days'),
  ('order', 11, NULL,  540.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '24 days'),
  ('order', 12, NULL,  900.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '22 days'),
  ('order', 13, NULL,  650.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '21 days'),
  ('order', 14, NULL,  730.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '20 days'),
  ('order', 15, NULL,  690.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('order', 16, NULL,  640.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '12 days'),
  ('order', 17, NULL,  680.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '10 days'),
  ('order', 18, NULL, 1160.00, 'cash',   'pending',  NULL),
  ('order', 19, NULL,  660.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '6 days'),
  ('order', 20, NULL,  560.00, 'wallet', 'paid',     CURRENT_TIMESTAMP - INTERVAL '5 days'),
  ('order', 21, NULL,  640.00, 'card',   'paid',     CURRENT_TIMESTAMP - INTERVAL '4 days'),
  ('order', 22, NULL,  210.00, 'cash',   'pending',  NULL),
  ('order', 23, NULL,  520.00, 'cash',   'pending',  NULL),
  ('order', 24, NULL,  220.00, 'card',   'refunded', CURRENT_TIMESTAMP - INTERVAL '15 days'),
  ('order', 25, NULL, 1120.00, 'wallet', 'refunded', CURRENT_TIMESTAMP - INTERVAL '11 days');

-- ============================================================================
-- 8. Complaints (20 rows, filed on completed bookings 1 to 20)
-- ============================================================================

INSERT INTO complaints (booking_id, admin_id, type, description, filed_at, status, action_taken, resolution_note)
VALUES
  (1,  NULL, 'No-show',            'The business owner arrived over an hour late and the slot was wasted.',              CURRENT_TIMESTAMP - INTERVAL '17 days', 'open',      NULL, NULL),
  (2,  NULL, 'Equipment misuse',   'The machine was used outside the agreed settings and needed recalibration.',         CURRENT_TIMESTAMP - INTERVAL '14 days', 'open',      NULL, NULL),
  (3,  1,    'Late return',        'The machine was returned after the booked end time and delayed the next customer.',  CURRENT_TIMESTAMP - INTERVAL '16 days', 'resolved',  'Warning sent to the business owner',             'Reviewed with both sides and the complaint was upheld.'),
  (4,  42,   'Late payment',       'The payment was only confirmed after the booking had finished.',                     CURRENT_TIMESTAMP - INTERVAL '11 days', 'resolved',  'Booking fee partly refunded',                    'Reviewed with both sides and the complaint was upheld.'),
  (5,  43,   'Poor communication', 'The business owner did not answer questions before the booking.',                    CURRENT_TIMESTAMP - INTERVAL '15 days', 'resolved',  'Warning sent to the business owner',             'Reviewed with both sides and the complaint was upheld.'),
  (6,  1,    'Damaged equipment',  'A part of the machine was damaged during the session.',                              CURRENT_TIMESTAMP - INTERVAL '9 days',  'resolved',  'Repair cost charged to the business owner',      'Reviewed with both sides and the complaint was upheld.'),
  (7,  42,   'No-show',            'Arrived late without prior notice.',                                                 CURRENT_TIMESTAMP - INTERVAL '13 days', 'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (8,  43,   'Equipment misuse',   'Wrong heat press temperature used on fabric.',                                       CURRENT_TIMESTAMP - INTERVAL '8 days',  'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (9,  1,    'Late return',        'Kiln unloading took longer than scheduled.',                                         CURRENT_TIMESTAMP - INTERVAL '12 days', 'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (10, NULL, 'Late payment',       'Wallet transfer arrived after session end.',                                         CURRENT_TIMESTAMP - INTERVAL '7 days',  'open',      NULL, NULL),
  (11, NULL, 'Poor communication', 'Did not share material specs ahead of time.',                                        CURRENT_TIMESTAMP - INTERVAL '10 days', 'open',      NULL, NULL),
  (12, NULL, 'Damaged equipment',  'Router bit chipped during hardwood cut.',                                            CURRENT_TIMESTAMP - INTERVAL '6 days',  'open',      NULL, NULL),
  (13, 42,   'No-show',            'Missed the first half of the print session.',                                        CURRENT_TIMESTAMP - INTERVAL '18 days', 'resolved',  'Warning sent to the business owner',             'Reviewed with both sides and the complaint was upheld.'),
  (14, 43,   'Equipment misuse',   'Left filament jammed inside the extruder.',                                          CURRENT_TIMESTAMP - INTERVAL '13 days', 'resolved',  'Repair cost charged to the business owner',      'Reviewed with both sides and the complaint was upheld.'),
  (15, 1,    'Late return',        'Print job ran 40 minutes past the booked slot.',                                     CURRENT_TIMESTAMP - INTERVAL '5 days',  'resolved',  'Booking fee partly refunded',                    'Reviewed with both sides and the complaint was upheld.'),
  (16, 42,   'Late payment',       'Delayed confirmation on booking invoice.',                                           CURRENT_TIMESTAMP - INTERVAL '14 days', 'resolved',  'Warning sent to the business owner',             'Reviewed with both sides and the complaint was upheld.'),
  (17, 43,   'Poor communication', 'Unclear instructions about leather thickness.',                                      CURRENT_TIMESTAMP - INTERVAL '9 days',  'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (18, 1,    'Damaged equipment',  'Embroidery needle snapped due to heavy canvas.',                                     CURRENT_TIMESTAMP - INTERVAL '4 days',  'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (19, 42,   'No-show',            'Arrived 50 minutes late to the workshop.',                                           CURRENT_TIMESTAMP - INTERVAL '12 days', 'dismissed', 'No action taken',                                'Not enough evidence, no action taken.'),
  (20, NULL, 'Equipment misuse',   'Print bed left uncleaned after PLA printing.',                                       CURRENT_TIMESTAMP - INTERVAL '19 days', 'open',      NULL, NULL);

-- ============================================================================
-- 9. Reviews (45 rows: 18 equipment + 15 business_owner + 12 product)
-- ============================================================================

INSERT INTO reviews (kind, reviewer_id, order_id, booking_id, rating, comment, created_at)
VALUES
  -- Equipment reviews (written by business owners on completed bookings)
  ('equipment', 10, NULL,  1, 5, 'Excellent results, I will book it again.',             CURRENT_TIMESTAMP - INTERVAL '17 days'),
  ('equipment', 10, NULL,  2, 4, 'Clean machine and it matched the description.',        CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('equipment', 11, NULL,  3, 5, 'Very smooth stitching and well-maintained machine.',   CURRENT_TIMESTAMP - INTERVAL '16 days'),
  ('equipment', 11, NULL,  4, 4, 'Embroidery precision was great for our polos.',        CURRENT_TIMESTAMP - INTERVAL '11 days'),
  ('equipment', 12, NULL,  5, 5, 'Cut oak panels cleanly with zero chatter.',            CURRENT_TIMESTAMP - INTERVAL '15 days'),
  ('equipment', 12, NULL,  6, 4, 'Strong CNC mill, helpful workshop staff.',             CURRENT_TIMESTAMP - INTERVAL '9 days'),
  ('equipment', 13, NULL,  7, 5, 'Four-colour press saved us hours of work.',            CURRENT_TIMESTAMP - INTERVAL '13 days'),
  ('equipment', 13, NULL,  8, 3, 'Machine worked fine, but the setup took a while.',     CURRENT_TIMESTAMP - INTERVAL '8 days'),
  ('equipment', 14, NULL,  9, 5, 'Even firing temperature across all mugs.',             CURRENT_TIMESTAMP - INTERVAL '12 days'),
  ('equipment', 14, NULL, 10, 5, 'Programmable kiln made firing effortless.',            CURRENT_TIMESTAMP - INTERVAL '7 days'),
  ('equipment', 15, NULL, 11, 4, 'Solid lathe and accurate speed control.',              CURRENT_TIMESTAMP - INTERVAL '10 days'),
  ('equipment', 16, NULL, 13, 5, 'Fast and reliable PLA printing.',                      CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('equipment', 16, NULL, 14, 4, 'Good print quality and clean bed.',                    CURRENT_TIMESTAMP - INTERVAL '13 days'),
  ('equipment', 16, NULL, 15, 5, 'Multi-material prints came out sharp.',                CURRENT_TIMESTAMP - INTERVAL '5 days'),
  ('equipment', 17, NULL, 16, 5, 'Clean leather cuts with no burn marks.',               CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('equipment', 17, NULL, 17, 4, 'Handled thick leather easily.',                        CURRENT_TIMESTAMP - INTERVAL '9 days'),
  ('equipment', 18, NULL, 18, 4, 'Clean machine and it matched the description.',        CURRENT_TIMESTAMP - INTERVAL '4 days'),
  ('equipment', 19, NULL, 19, 5, 'Sharp engraving detail on every plaque.',              CURRENT_TIMESTAMP - INTERVAL '12 days'),

  -- Business owner reviews (written by workshop owners on completed bookings)
  ('business_owner', 3, NULL,  1, 5, 'Very professional, welcome back anytime.',         CURRENT_TIMESTAMP - INTERVAL '17 days'),
  ('business_owner', 3, NULL,  2, 4, 'Good communication and prepared files.',           CURRENT_TIMESTAMP - INTERVAL '14 days'),
  ('business_owner', 2, NULL,  3, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '16 days'),
  ('business_owner', 2, NULL,  4, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '11 days'),
  ('business_owner', 2, NULL,  5, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '15 days'),
  ('business_owner', 4, NULL,  6, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '9 days'),
  ('business_owner', 5, NULL,  7, 4, 'Arrived on time and left the workshop tidy.',      CURRENT_TIMESTAMP - INTERVAL '13 days'),
  ('business_owner', 5, NULL,  8, 5, 'Very professional, welcome back anytime.',         CURRENT_TIMESTAMP - INTERVAL '8 days'),
  ('business_owner', 6, NULL,  9, 4, 'Good communication and prepared files.',           CURRENT_TIMESTAMP - INTERVAL '12 days'),
  ('business_owner', 6, NULL, 10, 5, 'Left the ceramics studio spotless.',               CURRENT_TIMESTAMP - INTERVAL '7 days'),
  ('business_owner', 4, NULL, 11, 4, 'Arrived on time and left the workshop tidy.',      CURRENT_TIMESTAMP - INTERVAL '10 days'),
  ('business_owner', 3, NULL, 13, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('business_owner', 3, NULL, 14, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '13 days'),
  ('business_owner', 7, NULL, 15, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '5 days'),
  ('business_owner', 4, NULL, 16, 2, 'There were problems during this booking.',         CURRENT_TIMESTAMP - INTERVAL '14 days'),

  -- Product reviews (written by buyers on delivered orders)
  ('product', 20,  1, NULL, 5, 'Beautiful work, I will order again.',                    CURRENT_TIMESTAMP - INTERVAL '34 days'),
  ('product', 21,  2, NULL, 4, 'As described and nicely packed.',                        CURRENT_TIMESTAMP - INTERVAL '32 days'),
  ('product', 22,  3, NULL, 5, 'Solid oak quality and smooth finish.',                   CURRENT_TIMESTAMP - INTERVAL '30 days'),
  ('product', 23,  4, NULL, 4, 'Mugs arrived safely with great glaze colour.',           CURRENT_TIMESTAMP - INTERVAL '29 days'),
  ('product', 24,  5, NULL, 5, 'Neat 3D prints, very sturdy on my desk.',                CURRENT_TIMESTAMP - INTERVAL '27 days'),
  ('product', 25,  6, NULL, 5, 'Genuine leather stitching looks awesome.',               CURRENT_TIMESTAMP - INTERVAL '25 days'),
  ('product', 26,  7, NULL, 4, 'Warm lighting from the salt lamp, love it.',             CURRENT_TIMESTAMP - INTERVAL '24 days'),
  ('product', 27,  8, NULL, 3, 'Good quality, but delivery took longer than expected.',  CURRENT_TIMESTAMP - INTERVAL '22 days'),
  ('product', 28,  9, NULL, 5, 'Thick cotton hoodie, great front print.',                CURRENT_TIMESTAMP - INTERVAL '21 days'),
  ('product', 29, 10, NULL, 4, 'Nice embroidery and soft towel fabric.',                 CURRENT_TIMESTAMP - INTERVAL '19 days'),
  ('product', 30, 11, NULL, 5, 'Engraving was crisp and delivered fast.',                CURRENT_TIMESTAMP - INTERVAL '18 days'),
  ('product', 31, 12, NULL, 5, 'Ceramic bowls look handmade and durable.',               CURRENT_TIMESTAMP - INTERVAL '16 days');

-- Mark older seeded reviews as viewed, leaving the latest reviews unseen for demo notifications.
UPDATE reviews
SET viewed_at = created_at + INTERVAL '1 hour'
WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '15 days';