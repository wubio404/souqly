-- Reference data used by pickers.
INSERT INTO equipment_types (type_name, default_image_url) VALUES
  ('Laser Cutter',       '/images/defaults/laser-cutter.jpeg'),
  ('CNC Router',         '/images/defaults/cnc-router.jpeg'),
  ('3D Printer',         '/images/defaults/3d-printer.jpeg'),
  ('Sewing Machine',     '/images/defaults/sewing-machine.jpeg'),
  ('Embroidery Machine', '/images/defaults/embroidery-machine.jpeg'),
  ('Heat Press',         '/images/defaults/heat-press.jpeg'),
  ('Screen Printer',     '/images/defaults/screen-printer.jpeg'),
  ('Vinyl Cutter',       '/images/defaults/vinyl-cutter.jpeg'),
  ('Pottery Kiln',       '/images/defaults/pottery-kiln.jpeg'),
  ('Lathe',              '/images/defaults/lathe.jpeg'),
  ('Injection Moulder',  '/images/defaults/injection-moulder.jpeg'),
  ('UV Printer',         '/images/defaults/uv-printer.jpeg');

INSERT INTO capabilities (operation, material) VALUES
  ('Laser Cutting', 'Acrylic'), ('Laser Cutting', 'Plywood'), ('Laser Cutting', 'Leather'),
  ('Laser Engraving', 'Wood'), ('Laser Engraving', 'Glass'),
  ('CNC Routing', 'MDF'), ('CNC Routing', 'Hardwood'), ('CNC Routing', 'Aluminium'),
  ('3D Printing', 'PLA'), ('3D Printing', 'Resin'),
  ('Stitching', 'Cotton'), ('Stitching', 'Leather'), ('Stitching', 'Denim'),
  ('Embroidery', 'Cotton'), ('Heat Transfer', 'Cotton'), ('Heat Transfer', 'Ceramic'),
  ('Screen Printing', 'Cotton'), ('Screen Printing', 'Paper'),
  ('Vinyl Cutting', 'Vinyl'), ('Ceramic Firing', 'Clay'),
  ('Turning', 'Wood'), ('Turning', 'Steel'),
  ('Injection Moulding', 'Polypropylene'), ('UV Printing', 'Acrylic');
