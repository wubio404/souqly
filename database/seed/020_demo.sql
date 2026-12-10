-- Demo data: Egyptian users, brands, workshops and machines, with orders, bookings, requests, offers,
-- complaints and reviews. Every demo account uses the password Demo@123 (emails end in @souqly.demo).
-- Dates are relative to the day the seed runs. Needs schema, procedures and 010_reference.sql first.

-- Users ------------------------------------------------------------------------------------------

INSERT INTO users (email, password_hash, fname, lname, phone_number, user_type, account_status, suspended_until)
SELECT v.p || '@souqly.demo', '$2b$10$dW4rYdp.oUnNcMy/GPeQNeEq1cEVcX7ugnyv4BTQPX7G8MV/JwiOG', v.f, v.l,
       '010' || lpad(((v.n * 7919317) % 100000000)::text, 8, '0'), v.t,
       CASE WHEN v.p = 'bishoy.emad' THEN 'suspended' ELSE 'active' END,
       CASE WHEN v.p = 'bishoy.emad' THEN now() + interval '7 days' END
FROM (SELECT x.*, row_number() OVER () AS n FROM (VALUES
  ('mahmoud.fathy','Mahmoud','Fathy','workshop_owner'), ('hoda.mansour','Hoda','Mansour','workshop_owner'),
  ('tarek.elsayed','Tarek','El-Sayed','workshop_owner'), ('nadia.farouk','Nadia','Farouk','workshop_owner'),
  ('karim.abdelrahman','Karim','Abdelrahman','workshop_owner'), ('mona.helmy','Mona','Helmy','workshop_owner'),
  ('ayman.shawky','Ayman','Shawky','workshop_owner'), ('salma.gaber','Salma','Gaber','workshop_owner'),
  ('omar.hassan','Omar','Hassan','business_owner'), ('yasmin.adel','Yasmin','Adel','business_owner'),
  ('mostafa.ibrahim','Mostafa','Ibrahim','business_owner'), ('dina.samir','Dina','Samir','business_owner'),
  ('khaled.nabil','Khaled','Nabil','business_owner'), ('rania.zaki','Rania','Zaki','business_owner'),
  ('hazem.ashraf','Hazem','Ashraf','business_owner'), ('laila.mostafa','Laila','Mostafa','business_owner'),
  ('sherif.naguib','Sherif','Naguib','business_owner'), ('heba.ramadan','Heba','Ramadan','business_owner'),
  ('ahmed.mohamed','Ahmed','Mohamed','buyer'), ('mariam.khaled','Mariam','Khaled','buyer'),
  ('youssef.ali','Youssef','Ali','buyer'), ('nour.hossam','Nour','Hossam','buyer'),
  ('ali.tamer','Ali','Tamer','buyer'), ('fatma.ezzat','Fatma','Ezzat','buyer'),
  ('mina.george','Mina','George','buyer'), ('salma.ahmed','Salma','Ahmed','buyer'),
  ('mohamed.essam','Mohamed','Essam','buyer'), ('aya.mahmoud','Aya','Mahmoud','buyer'),
  ('kareem.wael','Kareem','Wael','buyer'), ('jana.sherif','Jana','Sherif','buyer'),
  ('hana.mostafa','Hana','Mostafa','buyer'), ('omar.tarek','Omar','Tarek','buyer'),
  ('rawan.adel','Rawan','Adel','buyer'), ('ziad.hany','Ziad','Hany','buyer'),
  ('farida.samy','Farida','Samy','buyer'), ('adham.reda','Adham','Reda','buyer'),
  ('malak.yasser','Malak','Yasser','buyer'), ('seif.magdy','Seif','Magdy','buyer'),
  ('layla.nasser','Layla','Nasser','buyer'), ('bishoy.emad','Bishoy','Emad','buyer'),
  ('sara.anwar','Sara','Anwar','admin'), ('waleed.fouad','Waleed','Fouad','admin')
) AS x(p, f, l, t)) AS v
ORDER BY v.n;

INSERT INTO workshop_owners SELECT user_id FROM users WHERE user_type = 'workshop_owner';
INSERT INTO business_owners SELECT user_id FROM users WHERE user_type = 'business_owner';
INSERT INTO admins (user_id, created_by)
SELECT u.user_id, (SELECT user_id FROM users WHERE email = 'admin@souqly.local')
FROM users u WHERE u.user_type = 'admin' AND u.email <> 'admin@souqly.local';

INSERT INTO buyers (user_id, street, city, governorate)
SELECT u.user_id, v.street, v.city, v.gov
FROM (VALUES
  ('ahmed.mohamed','14 Abbas El Akkad St','Nasr City','Cairo'), ('mariam.khaled','7 Road 9','Maadi','Cairo'),
  ('youssef.ali','22 El Tahrir St','Dokki','Giza'), ('nour.hossam','5 Syria St','Mohandessin','Giza'),
  ('ali.tamer','31 Smouha Axis','Smouha','Alexandria'), ('fatma.ezzat','18 El Gomhoreya St','Mansoura','Dakahlia'),
  ('mina.george','3 El Nozha St','Heliopolis','Cairo'), ('salma.ahmed','9 Hassan Sabry St','Zamalek','Cairo'),
  ('mohamed.essam','60 El Geish St','Tanta','Gharbia'), ('aya.mahmoud','12 Sidi Gaber St','Sidi Gaber','Alexandria'),
  ('kareem.wael','25 90th Street','New Cairo','Cairo'), ('jana.sherif','8 El Haram St','Haram','Giza'),
  ('hana.mostafa','41 El Horreya St','Assiut','Assiut'), ('omar.tarek','2 Corniche El Nile','Luxor','Luxor'),
  ('rawan.adel','16 El Salam St','Port Said','Port Said'), ('ziad.hany','27 El Geish St','Suez','Suez'),
  ('farida.samy','6 Mehwar El Mostakbal','6th of October','Giza'), ('adham.reda','11 El Shohada St','Zagazig','Sharqia'),
  ('malak.yasser','19 El Nasr St','Shubra','Cairo'), ('seif.magdy','4 Gamal Abdel Nasser St','Damanhour','Beheira'),
  ('layla.nasser','33 El Merghany St','Heliopolis','Cairo'), ('bishoy.emad','10 El Bahr St','Fayoum','Fayoum')
) AS v(p, street, city, gov)
JOIN users u ON u.email = v.p || '@souqly.demo';

-- Storefronts and products -----------------------------------------------------------------------

INSERT INTO storefronts (owner_id, brand_name, description)
SELECT u.user_id, v.brand, v.descr
FROM (VALUES
  ('omar.hassan','Khan Crafts','Brass and leather souvenirs inspired by Khan El Khalili.'),
  ('yasmin.adel','Nile Threads','Everyday clothing in Egyptian cotton and linen.'),
  ('mostafa.ibrahim','Delta Woodworks','Handmade wooden kitchenware, games and shelves.'),
  ('dina.samir','Pharaoh Prints','Screen-printed home goods and posters with Egyptian designs.'),
  ('khaled.nabil','Alex Ceramics','Hand-fired ceramics from Alexandria.'),
  ('rania.zaki','Siwa Home Decor','Home decor made with Siwa palm, salt and olive wood.'),
  ('hazem.ashraf','Cairo 3D Lab','3D printed gadgets, figurines and custom keychains.'),
  ('laila.mostafa','Sinai Leatherworks','Leather accessories, stitched by hand.'),
  ('sherif.naguib','Giza Embroidery House','Machine and hand embroidered fashion and home textiles.'),
  ('heba.ramadan','Mansoura Gifts','Engraved and laser-cut personalised gifts.'),
  ('omar.hassan','Souq El Hadaya','Gift ideas and seasonal decorations for every occasion.'),
  ('yasmin.adel','Zamalek Tees','Cairo streetwear and Arabic calligraphy prints.')
) AS v(p, brand, descr)
JOIN users u ON u.email = v.p || '@souqly.demo';

INSERT INTO products (store_id, pname, type, weight, description, price, stock_qty, is_listed)
SELECT s.store_id, v.pname, v.type, v.weight, v.descr, v.price, v.stock, v.listed
FROM (VALUES
  ('Khan Crafts','Brass Pharaoh Keychain','Souvenirs',0.05,'Cast brass keychain with a pharaoh mask.',35,120,true),
  ('Khan Crafts','Engraved Brass Tray','Home',0.6,'Round brass tray with a hand-engraved pattern.',240,40,true),
  ('Khan Crafts','Hand-Stitched Leather Wallet','Accessories',0.12,'Bifold wallet in vegetable-tanned leather.',310,55,true),
  ('Khan Crafts','Khan El Khalili Lantern','Home',0.8,'Coloured glass and metal lantern.',420,25,true),
  ('Nile Threads','Cotton Galabeya Shirt','Clothing',0.35,'Light Egyptian cotton shirt with a galabeya collar.',380,60,true),
  ('Nile Threads','Embroidered Polo Shirt','Clothing',0.3,'Pique polo with a small embroidered logo.',290,80,true),
  ('Nile Threads','Denim Jacket Delta','Clothing',0.9,'Medium-weight denim jacket.',780,30,true),
  ('Nile Threads','Linen Summer Scarf','Accessories',0.1,'Thin linen scarf in three colours.',160,0,true),
  ('Delta Woodworks','Oak Serving Board','Kitchen',1.2,'Solid oak board with a juice groove.',260,45,true),
  ('Delta Woodworks','Walnut Phone Stand','Accessories',0.25,'CNC-cut walnut stand for phones and tablets.',120,100,true),
  ('Delta Woodworks','Wooden Chess Set','Games',2.1,'Turned wooden pieces with a folding board.',650,20,true),
  ('Delta Woodworks','MDF Wall Shelf','Home',3.5,'Floating shelf, painted white.',410,18,true),
  ('Pharaoh Prints','Printed Cotton Tote Bag','Accessories',0.2,'Canvas tote with a screen-printed hieroglyph design.',95,150,true),
  ('Pharaoh Prints','Custom Mug (Hieroglyph)','Kitchen',0.4,'Ceramic mug printed with your name in hieroglyphs.',85,200,true),
  ('Pharaoh Prints','Screen-Printed T-Shirt','Clothing',0.25,'Cotton T-shirt with a four-colour print.',210,90,true),
  ('Pharaoh Prints','A3 Cairo Skyline Poster','Decor',0.1,'A3 art poster on thick paper.',70,120,true),
  ('Alex Ceramics','Hand-Fired Coffee Mug','Kitchen',0.35,'Stoneware mug with a blue glaze.',110,75,true),
  ('Alex Ceramics','Ceramic Dinner Bowl Set','Kitchen',2.4,'Set of four dinner bowls.',520,22,true),
  ('Alex Ceramics','Glazed Planter Pot','Garden',1.8,'Frost-resistant planter with a drainage hole.',190,40,true),
  ('Alex Ceramics','Alexandria Tile Coaster Set','Home',0.6,'Six ceramic coasters with a cork back.',150,60,true),
  ('Siwa Home Decor','Siwa Salt Lamp','Home',2.0,'Natural salt lamp with a wooden base.',340,35,true),
  ('Siwa Home Decor','Palm Fibre Basket','Home',0.7,'Basket woven from Siwa palm fibre.',180,50,true),
  ('Siwa Home Decor','Handwoven Kilim Cushion','Home',0.9,'Kilim cushion cover with a filled insert.',275,28,true),
  ('Siwa Home Decor','Olive Wood Candle Holder','Home',0.5,'Turned olive wood holder for pillar candles.',130,65,true),
  ('Cairo 3D Lab','3D Printed Phone Stand','Accessories',0.08,'Foldable desk stand printed in PLA.',60,140,true),
  ('Cairo 3D Lab','Resin Pharaoh Figurine','Collectibles',0.12,'Detailed 10 cm figurine, hand painted.',220,45,true),
  ('Cairo 3D Lab','Custom Name Keychain','Souvenirs',0.03,'Keychain printed with any name.',40,200,true),
  ('Cairo 3D Lab','Desk Cable Organizer','Office',0.06,'Holds up to six cables.',55,110,true),
  ('Sinai Leatherworks','Leather Laptop Sleeve','Accessories',0.4,'Fits 13 and 14 inch laptops.',480,30,true),
  ('Sinai Leatherworks','Bifold Leather Wallet','Accessories',0.1,'Slim wallet with six card slots.',350,50,true),
  ('Sinai Leatherworks','Leather Passport Holder','Accessories',0.08,'Holds a passport and two cards.',230,70,true),
  ('Sinai Leatherworks','Hand-Stitched Belt','Accessories',0.25,'Full-grain leather belt with a brass buckle.',290,12,true),
  ('Giza Embroidery House','Embroidered Cap','Clothing',0.1,'Cotton cap with embroidered lettering.',140,85,true),
  ('Giza Embroidery House','Monogram Bath Towel','Home',0.6,'Cotton towel with your initials.',320,40,true),
  ('Giza Embroidery House','Embroidered Table Runner','Home',0.3,'Linen runner with a floral pattern.',260,33,true),
  ('Giza Embroidery House','Tatreez Cross-Body Bag','Accessories',0.35,'Canvas bag with traditional tatreez stitching.',410,20,true),
  ('Mansoura Gifts','Engraved Wooden Plaque','Gifts',0.5,'Wood plaque with a laser-engraved message.',190,60,true),
  ('Mansoura Gifts','Laser-Cut Acrylic Sign','Gifts',0.3,'Custom acrylic sign for a desk or door.',230,45,true),
  ('Mansoura Gifts','Personalised Photo Frame','Gifts',0.4,'Engraved wooden photo frame, 15x20 cm.',175,70,true),
  ('Mansoura Gifts','Gift Box Set Deluxe','Gifts',1.5,'Gift box with a plaque, mug and notebook.',450,15,true),
  ('Souq El Hadaya','Handmade Soap Trio','Gifts',0.35,'Three natural soaps in a paper box.',120,90,true),
  ('Souq El Hadaya','Bamboo Desk Organizer','Office',0.8,'Four-compartment desk organizer.',210,38,true),
  ('Souq El Hadaya','Ramadan Fanous Decoration','Decor',0.5,'Hanging fanous with warm LED lights.',160,55,true),
  ('Souq El Hadaya','Stainless Steel Water Bottle','Kitchen',0.4,'Insulated 750 ml bottle. Discontinued.',250,0,false),
  ('Zamalek Tees','Cairo Streetwear Hoodie','Clothing',0.65,'Heavy cotton hoodie with a Cairo print.',560,40,true),
  ('Zamalek Tees','Vintage Print Tee','Clothing',0.22,'Washed cotton tee with a retro print.',240,95,true),
  ('Zamalek Tees','Slogan Tee Arabic Calligraphy','Clothing',0.22,'Tee with Arabic calligraphy in black ink.',260,70,true),
  ('Zamalek Tees','Graphic Tote Zamalek','Accessories',0.2,'Cotton tote with a Zamalek skyline.',120,80,true)
) AS v(brand, pname, type, weight, descr, price, stock, listed)
JOIN storefronts s ON s.brand_name = v.brand;

-- Workshops, equipment and capabilities ----------------------------------------------------------

INSERT INTO workshops (owner_id, wname, street, city, governorate, open_time, close_time, working_days)
SELECT u.user_id, v.wname, v.street, v.city, v.gov, v.o::time, v.c::time, v.days
FROM (VALUES
  ('mahmoud.fathy','Fathy Laser and CNC','18 El Sahel St','Shubra','Cairo','09:00','17:00','Sat-Thu'),
  ('mahmoud.fathy','Fathy Textile Corner','5 Makram Ebeid St','Nasr City','Cairo','09:00','17:00','Sat-Thu'),
  ('hoda.mansour','Mansour Makers Space','12 Road 233','Maadi','Cairo','09:00','17:00','Sun-Thu'),
  ('tarek.elsayed','El-Sayed Wood and Metal','Industrial Zone 3','6th of October','Giza','09:00','17:00','Sat-Thu'),
  ('nadia.farouk','Farouk Print House','40 Smouha Axis','Smouha','Alexandria','09:00','17:00','Sun-Thu'),
  ('karim.abdelrahman','Abdelrahman Ceramics Studio','7 El Gomhoreya St','Mansoura','Dakahlia','09:00','17:00','Sat-Wed'),
  ('mona.helmy','Helmy 3D and Prototyping','23 Tahrir St','Dokki','Giza','09:00','17:00','Sun-Thu'),
  ('ayman.shawky','Shawky Industrial Workshop','Block 14, Industrial Area','10th of Ramadan','Sharqia','09:00','17:00','Sat-Thu'),
  ('salma.gaber','Gaber Sewing Atelier','15 El Bahr St','Tanta','Gharbia','09:00','17:00','Sat-Thu'),
  ('mona.helmy','Assiut Craft Hub','9 El Walideya St','Assiut','Assiut','09:00','17:00','Sat-Wed')
) AS v(p, wname, street, city, gov, o, c, days)
JOIN users u ON u.email = v.p || '@souqly.demo';

INSERT INTO equipment (workshop_id, type_id, model, description, condition, renting_price_per_hour, minimum_time_slot, operational_status)
SELECT w.workshop_id, t.type_id, v.model, v.descr, v.cond, v.price, v.slot, v.op
FROM (VALUES
  ('Fathy Laser and CNC','Laser Cutter','Thunder Laser Nova 51','80W CO2 laser, 1300x900 mm bed.','good',180,60,'operational'),
  ('Fathy Laser and CNC','Laser Cutter','Omtech 60W CO2','60W CO2 laser with a rotary attachment.','good',150,60,'operational'),
  ('Fathy Laser and CNC','CNC Router','Shapeoko Pro','1200x800 mm bed, 1.5 kW spindle.','new',220,120,'operational'),
  ('Fathy Textile Corner','Sewing Machine','Juki DDL-8700','Industrial straight stitch machine.','good',60,60,'operational'),
  ('Fathy Textile Corner','Embroidery Machine','Brother PR1055X','10-needle embroidery machine.','new',90,60,'operational'),
  ('Mansour Makers Space','3D Printer','Prusa MK4','FDM printer, 250x210x220 mm.','new',70,60,'operational'),
  ('Mansour Makers Space','3D Printer','Creality K1 Max','Fast FDM printer, enclosed.','good',55,60,'operational'),
  ('Mansour Makers Space','Vinyl Cutter','Roland GS-24','24 inch vinyl cutter with contour cutting.','good',65,60,'operational'),
  ('Mansour Makers Space','UV Printer','Mimaki UJF-3042','Flatbed UV printer, 300x420 mm.','fair',260,120,'operational'),
  ('El-Sayed Wood and Metal','CNC Router','Tormach 440','CNC mill for aluminium and hardwood.','good',240,120,'operational'),
  ('El-Sayed Wood and Metal','Lathe','Jet 1440VS','Variable speed lathe, 1 m bed.','good',110,60,'operational'),
  ('El-Sayed Wood and Metal','Laser Cutter','Trotec Speedy 300','80W laser for leather and glass.','new',210,60,'operational'),
  ('Farouk Print House','Screen Printer','Riley Hopkins 4-Color','Four-colour, one-station press.','good',95,60,'operational'),
  ('Farouk Print House','Heat Press','Hotronix Fusion','40x50 cm clamshell heat press.','good',45,60,'operational'),
  ('Farouk Print House','Heat Press','Cap and Mug Press','Combo press for caps and mugs.','fair',40,60,'operational'),
  ('Farouk Print House','UV Printer','Roland LEF2-200','Flatbed UV printer with white ink.','good',280,120,'operational'),
  ('Abdelrahman Ceramics Studio','Pottery Kiln','Skutt KM-1027','Electric kiln, 80 litres.','good',130,120,'operational'),
  ('Abdelrahman Ceramics Studio','Pottery Kiln','Nabertherm L9','Electric kiln, 90 litres, programmable.','new',150,120,'operational'),
  ('Helmy 3D and Prototyping','3D Printer','Formlabs Form 3','Resin printer for high detail parts.','new',120,60,'operational'),
  ('Helmy 3D and Prototyping','3D Printer','Bambu X1 Carbon','Fast multi-material FDM printer.','new',85,60,'operational'),
  ('Helmy 3D and Prototyping','Laser Cutter','xTool P2 55W','55W CO2 laser, enclosed.','fair',120,60,'operational'),
  ('Shawky Industrial Workshop','Injection Moulder','Arburg Allrounder 270','Injection moulding press, 35 tonnes.','good',350,120,'operational'),
  ('Shawky Industrial Workshop','Lathe','Pinacho S-90','Metal lathe. Under repair.','fair',95,60,'maintenance'),
  ('Gaber Sewing Atelier','Sewing Machine','Brother S-7300A','Home and light industrial sewing machine.','good',50,60,'operational'),
  ('Gaber Sewing Atelier','Sewing Machine','Pfaff 1245 Heavy Duty','Heavy-duty walking foot machine.','good',70,60,'operational'),
  ('Gaber Sewing Atelier','Embroidery Machine','Tajima TEJT-C1501','Single-head embroidery machine. Out of service.','good',130,60,'out_of_service'),
  ('Assiut Craft Hub','Laser Cutter','Epilog Zing 24','40W laser, 600x400 mm bed.','good',140,60,'operational'),
  ('Assiut Craft Hub','Vinyl Cutter','Silhouette Cameo 4 Pro','Small-format vinyl and paper cutter.','good',35,60,'operational')
) AS v(wname, type_name, model, descr, cond, price, slot, op)
JOIN workshops w ON w.wname = v.wname
JOIN equipment_types t ON t.type_name = v.type_name;

INSERT INTO equipment_capabilities (eid, capability_id, units_per_hour)
SELECT e.eid, c.capability_id, v.uph
FROM (VALUES
  ('Thunder Laser Nova 51','Laser Cutting','Acrylic',30), ('Thunder Laser Nova 51','Laser Cutting','Plywood',40),
  ('Omtech 60W CO2','Laser Cutting','Plywood',35), ('Omtech 60W CO2','Laser Engraving','Wood',50),
  ('Shapeoko Pro','CNC Routing','MDF',12), ('Shapeoko Pro','CNC Routing','Hardwood',6),
  ('Juki DDL-8700','Stitching','Cotton',25), ('Juki DDL-8700','Stitching','Denim',15),
  ('Brother PR1055X','Embroidery','Cotton',20),
  ('Prusa MK4','3D Printing','PLA',8), ('Creality K1 Max','3D Printing','PLA',10),
  ('Roland GS-24','Vinyl Cutting','Vinyl',40), ('Mimaki UJF-3042','UV Printing','Acrylic',15),
  ('Tormach 440','CNC Routing','Aluminium',5), ('Tormach 440','CNC Routing','Hardwood',7),
  ('Jet 1440VS','Turning','Wood',6), ('Jet 1440VS','Turning','Steel',3),
  ('Trotec Speedy 300','Laser Cutting','Leather',25), ('Trotec Speedy 300','Laser Engraving','Glass',20),
  ('Riley Hopkins 4-Color','Screen Printing','Cotton',60), ('Riley Hopkins 4-Color','Screen Printing','Paper',120),
  ('Hotronix Fusion','Heat Transfer','Cotton',40), ('Cap and Mug Press','Heat Transfer','Ceramic',30),
  ('Roland LEF2-200','UV Printing','Acrylic',18),
  ('Skutt KM-1027','Ceramic Firing','Clay',10), ('Nabertherm L9','Ceramic Firing','Clay',14),
  ('Formlabs Form 3','3D Printing','Resin',5), ('Bambu X1 Carbon','3D Printing','PLA',12),
  ('xTool P2 55W','Laser Cutting','Acrylic',22), ('xTool P2 55W','Laser Cutting','Plywood',28),
  ('Arburg Allrounder 270','Injection Moulding','Polypropylene',400),
  ('Pinacho S-90','Turning','Steel',2),
  ('Brother S-7300A','Stitching','Cotton',22), ('Pfaff 1245 Heavy Duty','Stitching','Leather',10),
  ('Pfaff 1245 Heavy Duty','Stitching','Denim',14), ('Tajima TEJT-C1501','Embroidery','Cotton',35),
  ('Epilog Zing 24','Laser Engraving','Wood',45), ('Epilog Zing 24','Laser Cutting','Plywood',30),
  ('Silhouette Cameo 4 Pro','Vinyl Cutting','Vinyl',25)
) AS v(model, op, mat, uph)
JOIN equipment e ON e.model = v.model
JOIN capabilities c ON c.operation = v.op AND c.material = v.mat;

-- Hourly slots for operational equipment, from 3 weeks ago to 3 weeks ahead (Africa/Cairo, 09:00-17:00).
INSERT INTO availability_slots (eid, start_time, end_time)
SELECT e.eid, g.ts AT TIME ZONE 'Africa/Cairo',
       (g.ts + make_interval(mins => e.minimum_time_slot)) AT TIME ZONE 'Africa/Cairo'
FROM equipment e
CROSS JOIN generate_series(-21, 21) AS d(off)
CROSS JOIN LATERAL generate_series(
  (current_date + d.off)::timestamp + interval '9 hours',
  (current_date + d.off)::timestamp + interval '17 hours' - make_interval(mins => e.minimum_time_slot),
  make_interval(mins => e.minimum_time_slot)) AS g(ts)
WHERE e.status = 'listed' AND e.operational_status = 'operational';

-- Helper: set a freshly created booking to its final status (dropped automatically at the end of the session).
CREATE FUNCTION pg_temp.demo_settle_booking(p_id INT, p_status TEXT) RETURNS void LANGUAGE plpgsql AS $$
DECLARE v_created TIMESTAMPTZ;
BEGIN
  UPDATE bookings SET created_at = LEAST(now() - interval '1 hour', start_time - interval '4 days')
  WHERE booking_id = p_id RETURNING created_at INTO v_created;
  IF p_status = 'pending' THEN RETURN; END IF;
  UPDATE bookings SET status = p_status WHERE booking_id = p_id;
  IF p_status IN ('rejected', 'cancelled') THEN
    UPDATE availability_slots SET booking_id = NULL, status = 'available' WHERE booking_id = p_id;
  END IF;
  IF p_status = 'rejected' THEN RETURN; END IF;
  UPDATE payments SET status = CASE WHEN p_status = 'cancelled' THEN 'refunded' ELSE 'paid' END,
                      payment_date = v_created + interval '1 hour'
  WHERE booking_id = p_id;
END $$;

-- Bookings made directly by business owners -------------------------------------------------------

DO $$
DECLARE r RECORD; v_start TIMESTAMPTZ; v_bo INT; v_eid INT; v_id INT;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('omar.hassan','Thunder Laser Nova 51',-18,10,3,'completed','card'),
    ('omar.hassan','Omtech 60W CO2',-15,9,4,'completed','card'),
    ('yasmin.adel','Juki DDL-8700',-17,9,6,'completed','wallet'),
    ('yasmin.adel','Brother PR1055X',-12,10,3,'completed','card'),
    ('mostafa.ibrahim','Shapeoko Pro',-16,9,4,'completed','card'),
    ('mostafa.ibrahim','Tormach 440',-10,11,4,'completed','card'),
    ('dina.samir','Riley Hopkins 4-Color',-14,9,5,'completed','cash'),
    ('dina.samir','Hotronix Fusion',-9,13,3,'completed','card'),
    ('khaled.nabil','Skutt KM-1027',-13,9,6,'completed','card'),
    ('khaled.nabil','Nabertherm L9',-8,11,4,'completed','wallet'),
    ('rania.zaki','Jet 1440VS',-11,9,4,'completed','card'),
    ('rania.zaki','Shapeoko Pro',-7,13,2,'completed','card'),
    ('hazem.ashraf','Prusa MK4',-19,9,8,'completed','card'),
    ('hazem.ashraf','Creality K1 Max',-14,9,6,'completed','wallet'),
    ('hazem.ashraf','Bambu X1 Carbon',-6,10,5,'completed','card'),
    ('laila.mostafa','Trotec Speedy 300',-15,9,4,'completed','card'),
    ('laila.mostafa','Pfaff 1245 Heavy Duty',-10,9,6,'completed','cash'),
    ('sherif.naguib','Brother PR1055X',-5,9,4,'completed','card'),
    ('sherif.naguib','Juki DDL-8700',-4,10,5,'completed','card'),
    ('heba.ramadan','Epilog Zing 24',-13,9,4,'completed','wallet'),
    ('heba.ramadan','Silhouette Cameo 4 Pro',-7,10,3,'completed','card'),
    ('omar.hassan','Roland GS-24',-11,9,4,'completed','card'),
    ('yasmin.adel','Formlabs Form 3',-9,9,6,'completed','card'),
    ('mostafa.ibrahim','Roland LEF2-200',-12,11,4,'completed','card'),
    ('khaled.nabil','Mimaki UJF-3042',-5,9,4,'completed','wallet'),
    ('dina.samir','Arburg Allrounder 270',-8,9,8,'completed','card'),
    ('omar.hassan','Thunder Laser Nova 51',3,9,4,'accepted','card'),
    ('hazem.ashraf','Prusa MK4',2,9,6,'accepted','card'),
    ('laila.mostafa','Trotec Speedy 300',5,10,3,'accepted','wallet'),
    ('dina.samir','Riley Hopkins 4-Color',4,9,5,'accepted','card'),
    ('sherif.naguib','Pfaff 1245 Heavy Duty',6,9,4,'accepted','card'),
    ('yasmin.adel','Brother PR1055X',7,9,4,'pending','card'),
    ('khaled.nabil','Skutt KM-1027',8,9,4,'pending','card'),
    ('rania.zaki','Tormach 440',9,9,4,'pending','wallet'),
    ('heba.ramadan','Epilog Zing 24',10,10,3,'pending','card'),
    ('mostafa.ibrahim','Shapeoko Pro',4,9,4,'rejected','card'),
    ('omar.hassan','xTool P2 55W',3,9,4,'rejected','card'),
    ('hazem.ashraf','Formlabs Form 3',5,9,3,'rejected','card'),
    ('dina.samir','Hotronix Fusion',6,9,3,'cancelled','card'),
    ('laila.mostafa','Juki DDL-8700',3,9,4,'cancelled','wallet'),
    ('sherif.naguib','Prusa MK4',-2,9,3,'cancelled','card'),
    ('heba.ramadan','Roland GS-24',7,9,4,'cancelled','card')
  ) AS t(bo, model, day_off, hour, hrs, status, method)
  LOOP
    SELECT user_id INTO v_bo FROM users WHERE email = r.bo || '@souqly.demo';
    SELECT eid INTO v_eid FROM equipment WHERE model = r.model;
    v_start := ((current_date + r.day_off)::timestamp + make_interval(hours => r.hour)) AT TIME ZONE 'Africa/Cairo';
    v_id := sp_book_equipment(v_bo, v_eid, v_start, v_start + make_interval(hours => r.hrs), r.method);
    PERFORM pg_temp.demo_settle_booking(v_id, r.status);
  END LOOP;
END $$;

-- Requests and offers (accepted offers also create their booking) --------------------------------

CREATE TEMP TABLE _rq (key TEXT PRIMARY KEY, request_id INT, bo_id INT);

DO $$
DECLARE r RECORD; v_start TIMESTAMPTZ; v_end TIMESTAMPTZ; v_bo INT; v_req INT; v_eid INT; v_off INT; v_book INT;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('F1','omar.hassan','equipment','Laser Cutter',NULL,NULL,'Laser cutter for acrylic shop signs','Need 4 hours to cut 30 acrylic signs for a new cafe in Zamalek.',NULL,NULL,160,-20,-20,'fulfilled'),
    ('F2','yasmin.adel','production',NULL,'Stitching','Denim',NULL,'Stitch pockets and hems for a run of 400 jeans.',400,'pieces',70,-20,-20,'fulfilled'),
    ('F3','mostafa.ibrahim','equipment','CNC Router',NULL,NULL,'CNC router for hardwood panels','Cutting oak panels for a custom shelving order.',NULL,NULL,220,-19,-19,'fulfilled'),
    ('F4','dina.samir','production',NULL,'Screen Printing','Cotton',NULL,'Print a four-colour design on 600 cotton T-shirts.',600,'T-shirts',100,-20,-20,'fulfilled'),
    ('F5','khaled.nabil','production',NULL,'Ceramic Firing','Clay',NULL,'Fire 150 glazed mugs in one kiln session.',150,'mugs',140,-20,-20,'fulfilled'),
    ('F6','hazem.ashraf','production',NULL,'3D Printing','PLA',NULL,'Print 50 phone stands in PLA.',50,'pieces',90,4,4,'fulfilled'),
    ('F7','laila.mostafa','production',NULL,'Laser Cutting','Leather',NULL,'Cut 200 leather wallet blanks.',200,'pieces',200,8,8,'fulfilled'),
    ('F8','heba.ramadan','production',NULL,'Laser Engraving','Wood',NULL,'Engrave 120 wooden name plaques.',120,'plaques',140,6,6,'fulfilled'),
    ('C1','rania.zaki','equipment','Injection Moulder',NULL,NULL,'Injection moulder for prototype parts','Small test run of 200 polypropylene parts.',NULL,NULL,300,-6,-5,'closed'),
    ('C2','sherif.naguib','equipment','Embroidery Machine',NULL,NULL,'Embroidery machine for school logos','Logo embroidery on 80 uniforms.',NULL,NULL,110,-4,-3,'closed'),
    ('C3','yasmin.adel','production',NULL,'Heat Transfer','Cotton',NULL,'Heat-press logos on 300 shirts.',300,'shirts',60,-3,-2,'closed'),
    ('C4','mostafa.ibrahim','equipment','Lathe',NULL,NULL,'Lathe for wooden table legs','Turn 40 table legs.',NULL,NULL,120,-2,-1,'closed'),
    ('O1','omar.hassan','equipment','UV Printer',NULL,NULL,'UV printer for acrylic keychains','Print 300 keychains with a full-colour logo.',NULL,NULL,300,12,14,'open'),
    ('O2','yasmin.adel','production',NULL,'Embroidery','Cotton',NULL,'Embroider logos on 250 polo shirts.',250,'polo shirts',120,12,14,'open'),
    ('O3','mostafa.ibrahim','production',NULL,'CNC Routing','MDF',NULL,'Route 40 MDF wall panels.',40,'panels',250,12,14,'open'),
    ('O4','dina.samir','equipment','Vinyl Cutter',NULL,NULL,'Vinyl cutter for sticker sheets','Cut 500 custom stickers.',NULL,NULL,70,12,14,'open'),
    ('O5','khaled.nabil','production',NULL,'Ceramic Firing','Clay',NULL,'Fire 80 glazed bowls.',80,'bowls',160,12,14,'open'),
    ('O6','rania.zaki','equipment','Lathe',NULL,NULL,'Lathe for wooden handles','Turn 60 wooden handles.',NULL,NULL,130,12,14,'open'),
    ('O7','hazem.ashraf','production',NULL,'3D Printing','Resin',NULL,'Print 30 resin figurines.',30,'figurines',130,12,14,'open'),
    ('O8','laila.mostafa','production',NULL,'Stitching','Leather',NULL,'Stitch 100 leather bags.',100,'bags',90,12,14,'open'),
    ('O9','sherif.naguib','production',NULL,'Embroidery','Cotton',NULL,'Embroider 500 caps.',500,'caps',140,13,15,'open'),
    ('O10','heba.ramadan','equipment','Heat Press',NULL,NULL,'Heat press for mug printing','Press designs on 200 mugs.',NULL,NULL,50,12,14,'open'),
    ('O11','omar.hassan','production',NULL,'Laser Cutting','Plywood',NULL,'Cut 300 plywood coasters.',300,'coasters',160,13,14,'open'),
    ('O12','yasmin.adel','equipment','Sewing Machine',NULL,NULL,'Sewing machine for sample garments','Two days to make sample garments.',NULL,NULL,65,14,16,'open')
  ) AS t(key, bo, purpose, type_name, op, mat, ename, descr, qty, unit, budget, d0, d1, status)
  LOOP
    SELECT user_id INTO v_bo FROM users WHERE email = r.bo || '@souqly.demo';
    v_start := ((current_date + r.d0)::timestamp + interval '9 hours') AT TIME ZONE 'Africa/Cairo';
    v_end   := ((current_date + r.d1)::timestamp + interval '17 hours') AT TIME ZONE 'Africa/Cairo';
    INSERT INTO requests (business_owner_id, type_id, capability_id, request_purpose, equipment_name, description,
                          quantity, unit, max_budget_per_hour, desired_start, desired_end, status, created_at)
    VALUES (v_bo,
            (SELECT type_id FROM equipment_types WHERE type_name = r.type_name),
            (SELECT capability_id FROM capabilities WHERE operation = r.op AND material = r.mat),
            r.purpose, r.ename, r.descr, r.qty, r.unit, r.budget, v_start, v_end, r.status,
            LEAST(now() - interval '2 hours', v_start - interval '8 days'))
    RETURNING request_id INTO v_req;
    INSERT INTO _rq VALUES (r.key, v_req, v_bo);
  END LOOP;

  FOR r IN SELECT * FROM (VALUES
    ('F1','xTool P2 55W',-20,9,4,110,'accepted','Available that day, clean lens and fresh filters.','completed'),
    ('F1','Omtech 60W CO2',-20,9,4,140,'rejected','Higher rate, operator included.',NULL),
    ('F2','Pfaff 1245 Heavy Duty',-20,9,6,60,'accepted','Heavy-duty machine, ideal for denim.','completed'),
    ('F2','Juki DDL-8700',-20,9,6,55,'rejected','Lighter machine, slower on thick denim.',NULL),
    ('F3','Tormach 440',-19,9,4,200,'accepted','Handles oak up to 50 mm thick.','completed'),
    ('F3','Shapeoko Pro',-19,9,4,190,'rejected','Smaller bed, may need two passes.',NULL),
    ('F4','Riley Hopkins 4-Color',-20,9,6,85,'accepted','Four-colour press with fast drying.','completed'),
    ('F5','Nabertherm L9',-20,9,6,135,'accepted','A full kiln load fits 150 mugs.','completed'),
    ('F5','Skutt KM-1027',-20,9,6,125,'rejected','Smaller kiln, would need two loads.',NULL),
    ('F6','Bambu X1 Carbon',4,9,6,80,'accepted','Fast printer, ready within one day.','accepted'),
    ('F6','Prusa MK4',4,9,6,65,'rejected','Slower, but cheaper.',NULL),
    ('F7','Trotec Speedy 300',8,9,4,195,'accepted','Clean leather cuts with no scorching.','accepted'),
    ('F8','Omtech 60W CO2',6,9,4,135,'accepted','Fine detail on wood engraving.','accepted'),
    ('F8','Epilog Zing 24',6,9,4,130,'rejected','Smaller bed, one plaque at a time.',NULL),
    ('C2','Brother PR1055X',-3,9,4,95,'withdrawn','Withdrawn, the machine was needed for another job.',NULL),
    ('C3','Hotronix Fusion',-2,9,4,55,'withdrawn','Withdrawn after the request was closed.',NULL),
    ('O1','Mimaki UJF-3042',12,9,4,250,'pending','Flatbed UV printing in full colour.',NULL),
    ('O1','Roland LEF2-200',12,9,4,270,'pending','Includes a white ink layer.',NULL),
    ('O2','Brother PR1055X',13,9,6,85,'pending','Ten-needle machine, fast embroidery.',NULL),
    ('O3','Shapeoko Pro',12,9,8,210,'pending','Large bed, MDF cuts cleanly.',NULL),
    ('O4','Roland GS-24',12,9,4,60,'pending','Precise contour cutting.',NULL),
    ('O4','Silhouette Cameo 4 Pro',12,9,4,35,'pending','Budget option for smaller sheets.',NULL),
    ('O5','Skutt KM-1027',13,9,6,120,'pending','Programmable firing schedule.',NULL),
    ('O6','Jet 1440VS',12,9,6,105,'pending','Variable speed lathe, 1 m bed.',NULL),
    ('O7','Formlabs Form 3',12,9,6,115,'pending','High-detail resin printing.',NULL),
    ('O8','Pfaff 1245 Heavy Duty',12,9,6,65,'pending','Handles thick leather.',NULL),
    ('O10','Hotronix Fusion',12,9,4,42,'pending','Flat press with even pressure.',NULL),
    ('O10','Cap and Mug Press',12,9,4,38,'pending','Made for mugs and caps.',NULL),
    ('O11','Omtech 60W CO2',13,9,4,130,'pending','Rotary attachment available.',NULL),
    ('O11','Epilog Zing 24',13,9,4,125,'pending','Fast cutting on 4 mm plywood.',NULL),
    ('O11','xTool P2 55W',13,9,4,115,'pending','Lowest rate, enclosed machine.',NULL)
  ) AS t(key, model, day_off, hour, hrs, price, status, msg, bstatus)
  LOOP
    SELECT request_id, bo_id INTO v_req, v_bo FROM _rq WHERE key = r.key;
    SELECT eid INTO v_eid FROM equipment WHERE model = r.model;
    v_start := ((current_date + r.day_off)::timestamp + make_interval(hours => r.hour)) AT TIME ZONE 'Africa/Cairo';
    v_end   := v_start + make_interval(hours => r.hrs);
    INSERT INTO offers (request_id, eid, proposed_start, proposed_end, proposed_price_per_hour, message, status, created_at)
    VALUES (v_req, v_eid, v_start, v_end, r.price, r.msg, r.status,
            LEAST(now() - interval '1 hour', (SELECT created_at FROM requests WHERE request_id = v_req) + interval '1 day'))
    RETURNING offer_id INTO v_off;
    IF r.bstatus IS NOT NULL THEN
      v_book := sp_book_equipment(v_bo, v_eid, v_start, v_end, 'card', v_off, r.price);
      PERFORM pg_temp.demo_settle_booking(v_book, r.bstatus);
    END IF;
  END LOOP;
END $$;

DROP TABLE _rq;

-- Orders (placed through sp_place_order, then moved to their final status) ------------------------

DO $$
DECLARE r RECORD; v_buyer INT; v_items JSONB; v_id INT; v_date TIMESTAMPTZ;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('ahmed.mohamed',40,'delivered','card','Hand-Stitched Leather Wallet|1;Brass Pharaoh Keychain|2'),
    ('mariam.khaled',38,'delivered','wallet','Embroidered Polo Shirt|2;Printed Cotton Tote Bag|1'),
    ('youssef.ali',36,'delivered','cash','Oak Serving Board|1;Walnut Phone Stand|2'),
    ('nour.hossam',35,'delivered','card','Hand-Fired Coffee Mug|4;Alexandria Tile Coaster Set|1'),
    ('ali.tamer',33,'delivered','card','3D Printed Phone Stand|3;Desk Cable Organizer|2;Custom Name Keychain|5'),
    ('fatma.ezzat',31,'delivered','wallet','Leather Laptop Sleeve|1;Leather Passport Holder|1'),
    ('mina.george',30,'delivered','card','Siwa Salt Lamp|1;Olive Wood Candle Holder|2'),
    ('salma.ahmed',28,'delivered','card','Screen-Printed T-Shirt|2;Custom Mug (Hieroglyph)|2'),
    ('mohamed.essam',27,'delivered','cash','Cairo Streetwear Hoodie|1;Vintage Print Tee|2'),
    ('aya.mahmoud',25,'delivered','card','Monogram Bath Towel|2;Embroidered Table Runner|1'),
    ('kareem.wael',24,'delivered','wallet','Engraved Wooden Plaque|1;Personalised Photo Frame|2'),
    ('jana.sherif',22,'delivered','card','Ceramic Dinner Bowl Set|1;Glazed Planter Pot|2'),
    ('hana.mostafa',21,'delivered','card','Wooden Chess Set|1'),
    ('omar.tarek',20,'delivered','card','Handwoven Kilim Cushion|2;Palm Fibre Basket|1'),
    ('rawan.adel',14,'shipped','card','Tatreez Cross-Body Bag|1;Embroidered Cap|2'),
    ('ziad.hany',12,'shipped','wallet','Bifold Leather Wallet|1;Hand-Stitched Belt|1'),
    ('farida.samy',10,'shipped','card','Laser-Cut Acrylic Sign|1;Gift Box Set Deluxe|1'),
    ('adham.reda',9,'shipped','cash','Denim Jacket Delta|1;Cotton Galabeya Shirt|1'),
    ('malak.yasser',6,'paid','card','Khan El Khalili Lantern|1;Engraved Brass Tray|1'),
    ('seif.magdy',5,'paid','wallet','Resin Pharaoh Figurine|2;Custom Name Keychain|3'),
    ('layla.nasser',4,'paid','card','Slogan Tee Arabic Calligraphy|2;Graphic Tote Zamalek|1'),
    ('bishoy.emad',3,'paid','card','Bamboo Desk Organizer|1;Handmade Soap Trio|3'),
    ('ahmed.mohamed',2,'paid','card','Ramadan Fanous Decoration|2;MDF Wall Shelf|1'),
    ('mariam.khaled',1,'pending','cash','A3 Cairo Skyline Poster|3'),
    ('youssef.ali',1,'pending','cash','Oak Serving Board|2'),
    ('nour.hossam',15,'cancelled','card','Hand-Fired Coffee Mug|2'),
    ('ali.tamer',11,'cancelled','wallet','Cairo Streetwear Hoodie|2'),
    ('fatma.ezzat',7,'cancelled','card','Bifold Leather Wallet|1;Leather Passport Holder|1')
  ) AS t(buyer, days_ago, status, method, items)
  LOOP
    SELECT user_id INTO v_buyer FROM users WHERE email = r.buyer || '@souqly.demo';
    SELECT jsonb_agg(jsonb_build_object('pid', p.pid, 'qty', split_part(i, '|', 2)::INT)) INTO v_items
    FROM unnest(string_to_array(r.items, ';')) AS i
    JOIN products p ON p.pname = split_part(i, '|', 1);

    v_id := sp_place_order(v_buyer, v_items, r.method);
    v_date := now() - r.days_ago * interval '1 day';
    UPDATE product_orders SET order_date = v_date WHERE order_id = v_id;
    UPDATE payments SET payment_date = v_date + interval '5 minutes' WHERE order_id = v_id AND status = 'paid';

    IF r.status = 'delivered' THEN
      UPDATE product_orders SET status = 'delivered', delivered_at = v_date + interval '4 days' WHERE order_id = v_id;
      UPDATE payments SET status = 'paid', payment_date = v_date + interval '4 days' WHERE order_id = v_id AND status = 'pending';
    ELSIF r.status = 'shipped' THEN
      UPDATE product_orders SET status = 'shipped' WHERE order_id = v_id;
    ELSIF r.status = 'pending' THEN
      UPDATE product_orders SET status = 'pending' WHERE order_id = v_id;
      UPDATE payments SET status = 'pending', payment_date = NULL WHERE order_id = v_id;
    ELSIF r.status = 'cancelled' THEN
      CALL sp_cancel_order(v_buyer, v_id);
    END IF;
  END LOOP;
END $$;

-- Complaints (filed by workshop owners on completed bookings) ------------------------------------

INSERT INTO complaints (booking_id, admin_id, type, description, filed_at, status, action_taken, resolution_note)
SELECT c.booking_id,
       CASE WHEN c.st = 'open' THEN NULL
            ELSE (SELECT user_id FROM users
                  WHERE email = (ARRAY['admin@souqly.local','sara.anwar@souqly.demo','waleed.fouad@souqly.demo'])[c.n % 3 + 1]) END,
       (ARRAY['No-show','Equipment misuse','Late return','Late payment','Poor communication','Damaged equipment'])[c.n % 6 + 1],
       (ARRAY['The business owner arrived over an hour late and the slot was wasted.',
              'The machine was used outside the agreed settings and needed recalibration.',
              'The machine was returned after the booked end time and delayed the next customer.',
              'The payment was only confirmed after the booking had finished.',
              'The business owner did not answer questions before the booking.',
              'A part of the machine was damaged during the session.'])[c.n % 6 + 1],
       c.end_time + interval '3 hours', c.st,
       CASE c.st WHEN 'resolved' THEN (ARRAY['Warning sent to the business owner','Repair cost charged to the business owner','Booking fee partly refunded'])[c.n % 3 + 1] END,
       CASE c.st WHEN 'resolved' THEN 'Reviewed with both sides and the complaint was upheld.'
               WHEN 'dismissed' THEN 'Not enough evidence, no action taken.' END
FROM (SELECT b.booking_id, b.end_time, row_number() OVER (ORDER BY b.booking_id) AS n,
             CASE WHEN row_number() OVER (ORDER BY b.booking_id) % 10 IN (0,1,2) THEN 'open'
                  WHEN row_number() OVER (ORDER BY b.booking_id) % 10 IN (3,4,5,6) THEN 'resolved'
                  ELSE 'dismissed' END AS st
      FROM bookings b WHERE b.status = 'completed') c
WHERE c.n <= 20;

-- Reviews ----------------------------------------------------------------------------------------

-- Equipment reviews, written by the business owner after a completed booking.
INSERT INTO reviews (kind, reviewer_id, booking_id, rating, comment, created_at)
SELECT 'equipment', b.business_owner_id, b.booking_id, 3 + (b.booking_id * 5) % 3,
       (ARRAY['Machine worked fine, but the setup took a while.','Clean machine and it matched the description.',
              'Excellent results, I will book it again.'])[1 + (b.booking_id * 5) % 3],
       b.end_time + interval '1 day'
FROM (SELECT *, row_number() OVER (ORDER BY booking_id) AS n FROM bookings WHERE status = 'completed') b
WHERE b.n % 9 <> 0;

-- Business owner reviews, written by the workshop owner after a completed booking.
INSERT INTO reviews (kind, reviewer_id, booking_id, rating, comment, created_at)
SELECT 'business_owner', w.owner_id, b.booking_id,
       CASE WHEN EXISTS (SELECT 1 FROM complaints c WHERE c.booking_id = b.booking_id AND c.status = 'resolved') THEN 2
            ELSE 3 + (b.booking_id * 7) % 3 END,
       CASE WHEN EXISTS (SELECT 1 FROM complaints c WHERE c.booking_id = b.booking_id AND c.status = 'resolved')
            THEN 'There were problems during this booking.'
            ELSE (ARRAY['Arrived on time and left the workshop tidy.','Good communication and prepared files.',
                        'Very professional, welcome back anytime.'])[1 + (b.booking_id * 7) % 3] END,
       b.end_time + interval '1 day'
FROM (SELECT *, row_number() OVER (ORDER BY booking_id) AS n FROM bookings WHERE status = 'completed') b
JOIN equipment e ON e.eid = b.eid
JOIN workshops w ON w.workshop_id = e.workshop_id
WHERE b.n % 7 <> 0;

-- Product reviews, written by the buyer after a delivered order.
INSERT INTO reviews (kind, reviewer_id, order_id, rating, comment, created_at)
SELECT 'product', o.buyer_id, o.order_id, 3 + (o.order_id * 5) % 3,
       (ARRAY['Good quality, but delivery took longer than expected.','As described and nicely packed.',
              'Beautiful work, I will order again.'])[1 + (o.order_id * 5) % 3],
       o.delivered_at + interval '2 days'
FROM (SELECT *, row_number() OVER (ORDER BY order_id) AS n FROM product_orders WHERE status = 'delivered') o
WHERE o.n % 5 <> 0;

-- Realistic account and listing dates (most accounts are old, a few buyers are recent signups) -----

UPDATE users SET created_at = now() - (45 + (user_id % 9) * 6) * interval '1 day' WHERE email LIKE '%@souqly.demo';
UPDATE users u SET created_at = now() - v.days * interval '1 day'
FROM (VALUES ('rawan.adel',25),('ziad.hany',20),('farida.samy',18),('adham.reda',15),('malak.yasser',10)) AS v(p, days)
WHERE u.email = v.p || '@souqly.demo';
UPDATE storefronts s SET created_at = u.created_at + interval '1 day' FROM users u WHERE u.user_id = s.owner_id;
UPDATE products p SET created_at = s.created_at + interval '1 day' FROM storefronts s WHERE s.store_id = p.store_id;
UPDATE equipment e SET created_at = u.created_at + interval '2 days'
FROM workshops w JOIN users u ON u.user_id = w.owner_id WHERE w.workshop_id = e.workshop_id;
