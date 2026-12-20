import { Router } from 'express';
import { query } from '../db.js';
import { HttpError } from '../middleware/error.js';
import { validateCatalogBrandsQuery, validateCatalogEquipmentQuery } from '../validate.js';

export const router = Router();
//if the router has an id check it is a 9 digits id if not go to error handler
router.param('id', (req, res, next, v) => {
  if (!/^\d{1,9}$/.test(v)) {
    next(new HttpError(404, 'Not found'));
  } else {
    next();
  }
});

// Brand rating = average rating of delivered orders that contain the brand's products.
const brandAvgSubquery = `
  (SELECT ROUND(AVG(r.rating), 2)
   FROM reviews r
   WHERE r.kind = 'product' AND r.order_id IN (
     SELECT oi.order_id FROM order_items oi JOIN products px ON px.pid = oi.pid WHERE px.store_id = s.store_id))`;

const brandReviewsSubquery = `
  (SELECT COUNT(r.review_id)
   FROM reviews r
   WHERE r.kind = 'product' AND r.order_id IN (
     SELECT oi.order_id FROM order_items oi JOIN products px ON px.pid = oi.pid WHERE px.store_id = s.store_id))`;

// Equipment a business owner may rent: listed, working, and the workshop owner is active.
const rentable = `e.status = 'listed' AND e.operational_status = 'operational' AND wu.account_status = 'active'`;

function sortByRatingDesc(rows) {
  return rows.sort((a, b) => {
    if (a.avg_rating == null && b.avg_rating == null) return 0;
    if (a.avg_rating == null) return 1;
    if (b.avg_rating == null) return -1;
    return b.avg_rating - a.avg_rating;
  });
}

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
  const q = validateCatalogBrandsQuery(req.query);
  const where = ['v.listed_products > 0'];
  const params = [];
  if (q.q !== undefined) {
    params.push('%' + q.q + '%');
    where.push(`s.brand_name ILIKE $${params.length}`);
  }
  if (q.type !== undefined) {
    params.push(q.type);
    where.push(`EXISTS (SELECT 1 FROM products p WHERE p.store_id = s.store_id AND p.is_listed AND p.type = $${params.length})`);
  }
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description, s.image_url, u.fname || ' ' || u.lname AS owner_name,
            ${brandAvgSubquery} AS avg_rating, ${brandReviewsSubquery} AS reviews, v.available_products
     FROM storefronts s
     JOIN v_storefront_stats v ON v.store_id = s.store_id
     JOIN users u              ON u.user_id = s.owner_id AND u.account_status = 'active'
     WHERE ${where.join(' AND ')}
     ORDER BY s.brand_name`,
    params,
  );
  res.json(sortByRatingDesc(rows));
});

router.get('/brands/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description, s.image_url, u.fname || ' ' || u.lname AS owner_name,
            ${brandAvgSubquery} AS avg_rating
     FROM storefronts s
     JOIN users u ON u.user_id = s.owner_id AND u.account_status = 'active'
     WHERE s.store_id = $1`,
    [id],
  );
  if (!rows[0]) throw new HttpError(404, 'Brand not found');
  const [products, reviews, orderPids] = await Promise.all([
    query(
      `SELECT pid, pname, type, weight, description, price, stock_qty, image_url
       FROM products WHERE store_id = $1 AND is_listed ORDER BY pname`,
      [id],
    ),
    query(
      `SELECT r.review_id, r.order_id, r.rating, r.comment, r.created_at,
              u.fname || ' ' || u.lname AS reviewer_name
       FROM reviews r
       JOIN users u ON u.user_id = r.reviewer_id
       WHERE r.kind = 'product'
         AND r.order_id IN (
           SELECT oi.order_id FROM order_items oi JOIN products px ON px.pid = oi.pid WHERE px.store_id = $1
         )
       ORDER BY r.created_at DESC, r.review_id DESC`,
      [id],
    ),
    query(
      `SELECT oi.order_id, oi.pid, px.pname
       FROM order_items oi
       JOIN products px ON px.pid = oi.pid
       WHERE px.store_id = $1
       ORDER BY px.pname`,
      [id],
    ),
  ]);
  const itemsByOrder = new Map();
  for (const row of orderPids.rows) {
    const entry = itemsByOrder.get(row.order_id) || { pids: [], names: [] };
    entry.pids.push(row.pid);
    entry.names.push(row.pname);
    itemsByOrder.set(row.order_id, entry);
  }
  const reviewList = reviews.rows.map(({ order_id, ...r }) => ({
    ...r,
    product_ids: itemsByOrder.get(order_id)?.pids || [],
    ordered_items: itemsByOrder.get(order_id)?.names || [],
  }));
  res.json({ ...rows[0], products: products.rows, reviews: reviewList });
});

router.get('/products-status', async (req, res) => {
  const raw = String(req.query.pids || '');
  const pids = [...new Set(raw.split(',').map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n > 0))];
  if (!pids.length) return res.json([]);
  const { rows } = await query(
    `SELECT p.pid, p.pname, p.price, p.stock_qty, p.is_listed, p.admin_unlisted,
            (u.account_status = 'active') AS seller_active
     FROM products p
     JOIN storefronts s ON s.store_id = p.store_id
     JOIN users u       ON u.user_id = s.owner_id
     WHERE p.pid = ANY($1)`,
    [pids],
  );
  res.json(rows);
});

router.get('/equipment-types', async (req, res) => {
  const { rows } = await query('SELECT type_id, type_name, default_image_url FROM equipment_types ORDER BY type_name');
  res.json(rows);
});

router.get('/capabilities', async (req, res) => {
  const { rows } = await query('SELECT capability_id, operation, material FROM capabilities ORDER BY operation, material');
  res.json(rows);
});

router.get('/equipment', async (req, res) => {
  const q = validateCatalogEquipmentQuery(req.query);
  const where = [rentable];
  const params = [];
  if (q.type_id !== undefined) {
    params.push(q.type_id);
    where.push(`e.type_id = $${params.length}`);
  }
  if (q.capability_id !== undefined) {
    params.push(q.capability_id);
    where.push(`EXISTS (SELECT 1 FROM equipment_capabilities ec WHERE ec.eid = e.eid AND ec.capability_id = $${params.length})`);
  } else if (q.operation !== undefined) {
    params.push(q.operation);
    where.push(
      `EXISTS (
         SELECT 1 FROM equipment_capabilities ec
         JOIN capabilities c ON c.capability_id = ec.capability_id
         WHERE ec.eid = e.eid AND c.operation = $${params.length}
       )`,
    );
  }
  if (q.city !== undefined) {
    params.push('%' + q.city + '%');
    where.push(`w.city ILIKE $${params.length}`);
  }
  if (q.max_price !== undefined) {
    params.push(q.max_price);
    where.push(`e.renting_price_per_hour <= $${params.length}`);
  }
  const { rows } = await query(
    `SELECT e.eid, e.model, t.type_name, e.condition, e.renting_price_per_hour, e.minimum_time_slot,
            w.wname, w.city, wu.fname || ' ' || wu.lname AS workshop_owner_name, er.avg_rating,
            COALESCE(e.image_url, t.default_image_url) AS image_url
     FROM equipment e
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE ${where.join(' AND ')}
     ORDER BY e.renting_price_per_hour, e.eid`,
    params,
  );
  if (!rows.length) return res.json([]);

  const eids = rows.map((r) => r.eid);
  const placeholders = eids.map((_, i) => `$${i + 1}`).join(', ');
  const caps = await query(
    `SELECT ec.eid, c.operation, c.material, ec.units_per_hour
     FROM equipment_capabilities ec
     JOIN capabilities c ON c.capability_id = ec.capability_id
     WHERE ec.eid IN (${placeholders})
     ORDER BY c.operation, c.material`,
    eids,
  );
  const capText = new Map();
  for (const c of caps.rows) {
    const label = `${c.operation} · ${c.material} (${c.units_per_hour}/h)`;
    const list = capText.get(c.eid);
    if (list) list.push(label);
    else capText.set(c.eid, [label]);
  }
  for (const row of rows) {
    row.capabilities = (capText.get(row.eid) || []).join(', ');
  }
  res.json(sortByRatingDesc(rows));
});

router.get('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT e.eid, e.model, e.description, t.type_name, e.condition, e.renting_price_per_hour, e.minimum_time_slot,
            w.image_url AS workshop_image_url,
            w.wname, w.street, w.city, w.governorate, w.open_time, w.close_time, w.working_days,
            wu.fname || ' ' || wu.lname AS workshop_owner_name, er.avg_rating,
            COALESCE(e.image_url, t.default_image_url) AS image_url
     FROM equipment e
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE e.eid = $1 AND ${rentable}`,
    [id],
  );
  if (!rows[0]) throw new HttpError(404, 'Machine not found');
  const [caps, slots, reviews] = await Promise.all([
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
    query(
      `SELECT r.review_id, r.rating, r.comment, r.created_at,
              u.fname || ' ' || u.lname AS reviewer_name
       FROM reviews r
       JOIN bookings b ON b.booking_id = r.booking_id
       JOIN users u    ON u.user_id = r.reviewer_id
       WHERE r.kind = 'equipment' AND b.eid = $1
       ORDER BY r.created_at DESC, r.review_id DESC`,
      [id],
    ),
  ]);
  res.json({ ...rows[0], capabilities: caps.rows, slots: slots.rows, reviews: reviews.rows });
});