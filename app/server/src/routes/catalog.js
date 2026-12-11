import { Router } from 'express';
import { z } from 'zod';
import { query } from '../db.js';
import { HttpError } from '../middleware/error.js';

export const router = Router();
//if the router has an id check it is a 9 digits id if not go to error handler
router.param('id', (req, res, next, v) => {
    if (!/^\d{1,9}$/.test(v)) {
        next(new HttpError(404, 'Not found'));
    }
    else {
        next();
    }
});
// Browser forms send empty strings for blank filters.
const optional = (schema) => z.preprocess((v) => (v === '' ? undefined : v), schema.optional());

// Brand rating = average rating of delivered orders that contain the brand's products.
const brandRating = `
  LEFT JOIN LATERAL (
    SELECT ROUND(AVG(r.rating), 2) AS avg_rating, COUNT(r.review_id) AS reviews
    FROM reviews r
    WHERE r.kind = 'product' AND r.order_id IN (
      SELECT oi.order_id FROM order_items oi JOIN products px ON px.pid = oi.pid WHERE px.store_id = s.store_id)
  ) rt ON true`;

// Equipment a business owner may rent: listed, working, and the workshop owner is active.
const rentable = `e.status = 'listed' AND e.operational_status = 'operational' AND wu.account_status = 'active'`;

router.get('/product-types', async (req, res) => {
  const { rows } = await query(
    `SELECT DISTINCT p.type
     FROM products p
     JOIN storefronts s ON s.store_id = p.store_id
     JOIN users u       ON u.user_id = s.owner_id AND u.account_status = 'active'
     WHERE p.is_listed AND p.type IS NOT NULL
     ORDER BY p.type`,
  );
  res.json(rows.map((r) => r.type));
});

router.get('/brands', async (req, res) => {
  const q = z.object({ q: optional(z.string().trim().max(80)), type: optional(z.string().trim().max(50)) }).parse(req.query);
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description, u.fname || ' ' || u.lname AS owner_name,
            rt.avg_rating, rt.reviews, v.available_products
     FROM storefronts s
     JOIN v_storefront_stats v ON v.store_id = s.store_id
     JOIN users u              ON u.user_id = s.owner_id AND u.account_status = 'active'
     ${brandRating}
     WHERE v.listed_products > 0
       AND ($1::text IS NULL OR s.brand_name ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR EXISTS (
             SELECT 1 FROM products p WHERE p.store_id = s.store_id AND p.is_listed AND p.type = $2))
     ORDER BY rt.avg_rating DESC NULLS LAST, s.brand_name`,
    [q.q ?? null, q.type ?? null],
  );
  res.json(rows);
});

router.get('/brands/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description, u.fname || ' ' || u.lname AS owner_name, rt.avg_rating
     FROM storefronts s
     JOIN users u ON u.user_id = s.owner_id AND u.account_status = 'active'
     ${brandRating}
     WHERE s.store_id = $1`,
    [id],
  );
  if (!rows[0]) throw new HttpError(404, 'Brand not found');
  const products = await query(
    `SELECT pid, pname, type, weight, description, price, stock_qty
     FROM products WHERE store_id = $1 AND is_listed ORDER BY pname`,
    [id],
  );
  res.json({ ...rows[0], products: products.rows });
});

router.get('/equipment-types', async (req, res) => {
  const { rows } = await query('SELECT type_id, type_name FROM equipment_types ORDER BY type_name');
  res.json(rows);
});

router.get('/capabilities', async (req, res) => {
  const { rows } = await query('SELECT capability_id, operation, material FROM capabilities ORDER BY operation, material');
  res.json(rows);
});

router.get('/equipment', async (req, res) => {
  const q = z.object({
    type_id: optional(z.coerce.number().int().positive().max(2147483647)),
    capability_id: optional(z.coerce.number().int().positive().max(2147483647)),
    city: optional(z.string().trim().max(60)),
    max_price: optional(z.coerce.number().min(0).max(99999999)),
  }).parse(req.query);
  const { rows } = await query(
    `SELECT e.eid, e.model, t.type_name, e.condition, e.renting_price_per_hour, e.minimum_time_slot,
            w.wname, w.city, wu.fname || ' ' || wu.lname AS workshop_owner_name, er.avg_rating,
            COALESCE((SELECT string_agg(c.operation || ' · ' || c.material || ' (' || trim_scale(ec.units_per_hour)::text || '/h)',
                                        ', ' ORDER BY c.operation, c.material)
                      FROM equipment_capabilities ec JOIN capabilities c ON c.capability_id = ec.capability_id
                      WHERE ec.eid = e.eid), '') AS capabilities
     FROM equipment e
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE ${rentable}
       AND ($1::int IS NULL OR e.type_id = $1)
       AND ($2::int IS NULL OR EXISTS (SELECT 1 FROM equipment_capabilities ec WHERE ec.eid = e.eid AND ec.capability_id = $2))
       AND ($3::text IS NULL OR w.city ILIKE '%' || $3 || '%')
       AND ($4::numeric IS NULL OR e.renting_price_per_hour <= $4)
     ORDER BY er.avg_rating DESC NULLS LAST, e.renting_price_per_hour, e.eid`,
    [q.type_id ?? null, q.capability_id ?? null, q.city ?? null, q.max_price ?? null],
  );
  res.json(rows);
});

router.get('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT e.eid, e.model, e.description, t.type_name, e.condition, e.renting_price_per_hour, e.minimum_time_slot,
            w.wname, w.street, w.city, w.governorate, w.open_time, w.close_time, w.working_days,
            wu.fname || ' ' || wu.lname AS workshop_owner_name, er.avg_rating
     FROM equipment e
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE e.eid = $1 AND ${rentable}`,
    [id],
  );
  if (!rows[0]) throw new HttpError(404, 'Machine not found');
  const [caps, slots] = await Promise.all([
    query(
      `SELECT c.operation, c.material, ec.units_per_hour
       FROM equipment_capabilities ec JOIN capabilities c ON c.capability_id = ec.capability_id
       WHERE ec.eid = $1 ORDER BY c.operation, c.material`,
      [id],
    ),
    query(
      `SELECT start_time, end_time FROM availability_slots
       WHERE eid = $1 AND status = 'available' AND start_time > now() ORDER BY start_time`,
      [id],
    ),
  ]);
  res.json({ ...rows[0], capabilities: caps.rows, slots: slots.rows });
});
