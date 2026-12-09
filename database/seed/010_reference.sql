-- Reference data used by pickers.
INSERT INTO equipment_types (type_name) VALUES
  ('Laser Cutter'),
  ('CNC Router'),
  ('3D Printer'),
  ('Sewing Machine'),
  ('Embroidery Machine'),
  ('Heat Press'),
  ('Screen Printer'),
  ('Vinyl Cutter'),
  ('Pottery Kiln'),
  ('Lathe'),
  ('Injection Moulder'),
  ('UV Printer');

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
