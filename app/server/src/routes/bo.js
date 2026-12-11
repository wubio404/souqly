import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const router = Router();
router.use(requireAuth, requireRole('business_owner'));

//if the router has an id check it is a 9 digits id if not go to error handler
router.param('id', (req, res, next, v) => {
    if (!/^\d{1,9}$/.test(v)) {
        next(new HttpError(404, 'Not found'));
    }
    else {
        next();
    }
});

const intId = z.int().positive().max(2147483647);
const text = (max) => z.string().trim().min(1).max(max);
const method = z.enum(['card', 'cash', 'wallet']);
const date = z.coerce.date();
const count = z.coerce.number().int().positive().max(1_000_000_000);
const afterStart = [(v) => v.desired_end > v.desired_start, { message: 'End must be after start', path: ['desired_end'] }];

const storefront = z.object({ brand_name: text(80), description: z.string().trim().optional() });

const product = z.object({
  pid: intId.optional(),
  store_id: intId,
  pname: text(100),
  type: z.string().trim().max(50).optional(),
  weight: z.number().positive().max(99999).optional(),
  description: z.string().trim().optional(),
  price: z.number().positive().max(99999999),
  stock_qty: z.int().min(0).max(1_000_000),
});

const booking = z.object({ eid: intId, start_time: date, end_time: date, method })
  .refine((v) => v.end_time > v.start_time, { message: 'End must be after start', path: ['end_time'] });

const review = z.object({ rating: z.int().min(1).max(5), comment: z.string().trim().max(1000).optional() });

const recommendations = z.object({
  capability_id: count,
  quantity: count,
  max_budget_per_hour: z.coerce.number().positive().optional(),
  desired_start: date,
  desired_end: date,
}).refine(...afterStart);

const requestBase = {
  equipment_name: z.string().trim().max(100).optional(),
  description: z.string().trim().optional(),
  unit: z.string().trim().max(20).optional(),
  max_budget_per_hour: z.number().positive().max(99999999).optional(),
  desired_start: date,
  desired_end: date,
};
const request = z.discriminatedUnion('request_purpose', [
  z.object({ request_purpose: z.literal('equipment'), type_id: intId, quantity: count.optional(), ...requestBase }),
  z.object({ request_purpose: z.literal('production'), capability_id: intId, quantity: count, ...requestBase }),
]).refine(...afterStart);

const orderStatus = z.enum(['pending', 'paid', 'shipped', 'delivered', 'cancelled']);
const movableFrom = { shipped: ['pending', 'paid'], delivered: ['shipped'] };

// Storefronts -----------------------------------------------------------------

router.get('/storefronts', async (req, res) => {
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description, v.listed_products, v.available_products,
            v.out_of_stock_products, v.total_orders
     FROM storefronts s JOIN v_storefront_stats v ON v.store_id = s.store_id
     WHERE s.owner_id = $1
     ORDER BY s.created_at, s.store_id`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/storefronts', async (req, res) => {
  const b = storefront.parse(req.body);
  const { rows } = await query(
    'INSERT INTO storefronts (owner_id, brand_name, description) VALUES ($1, $2, $3) RETURNING store_id',
    [req.user.user_id, b.brand_name, b.description || null],
  );
  res.status(201).json(rows[0]);
});

router.put('/storefronts/:id', async (req, res) => {
  const b = storefront.parse(req.body);
  const { rowCount } = await query(
    'UPDATE storefronts SET brand_name = $1, description = $2 WHERE store_id = $3 AND owner_id = $4',
    [b.brand_name, b.description || null, Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Brand not found');
  res.status(204).end();
});

router.delete('/storefronts/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query('SELECT store_id FROM storefronts WHERE owner_id = $1 FOR UPDATE', [req.user.user_id]);
    if (!rows.some((r) => r.store_id === id)) throw new HttpError(404, 'Brand not found');
    if (rows.length === 1) throw new HttpError(400, 'You must keep at least one brand');
    const used = await c.query(
      'SELECT 1 FROM order_items oi JOIN products p ON p.pid = oi.pid WHERE p.store_id = $1 LIMIT 1', [id]);
    if (used.rowCount) throw new HttpError(400, 'This brand has orders, so it cannot be deleted. Unlist its products instead');
    await c.query('DELETE FROM storefronts WHERE store_id = $1', [id]);
  });
  res.status(204).end();
});

router.get('/storefronts/:id/products', async (req, res) => {
  const id = Number(req.params.id);
  const store = await query('SELECT brand_name FROM storefronts WHERE store_id = $1 AND owner_id = $2', [id, req.user.user_id]);
  if (!store.rows[0]) throw new HttpError(404, 'Brand not found');
  const { rows } = await query(
    `SELECT pid, pname, type, weight, description, price, stock_qty, is_listed
     FROM products WHERE store_id = $1 ORDER BY pname`,
    [id],
  );
  res.json({ brand_name: store.rows[0].brand_name, products: rows });
});

// Products --------------------------------------------------------------------

router.put('/products', async (req, res) => {
  const b = product.parse(req.body);
  const { rows } = await query('SELECT sp_upsert_product($1, $2, $3, $4, $5, $6, $7, $8, $9) AS pid', [
    req.user.user_id, b.pid ?? null, b.store_id, b.pname, b.type || null, b.weight ?? null,
    b.description || null, b.price, b.stock_qty,
  ]);
  res.json(rows[0]);
});

router.patch('/products/:id', async (req, res) => {
  const { is_listed } = z.object({ is_listed: z.boolean() }).parse(req.body);
  const { rowCount } = await query(
    `UPDATE products p SET is_listed = $1 FROM storefronts s
     WHERE p.pid = $2 AND s.store_id = p.store_id AND s.owner_id = $3`,
    [is_listed, Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Product not found');
  res.status(204).end();
});

// Buyer orders containing my products -----------------------------------------

router.get('/orders', async (req, res) => {
  const { status } = z.object({ status: orderStatus.or(z.literal('')).optional() }).parse(req.query);
  const { rows } = await query(
    `SELECT o.order_id, o.order_date, o.status,
            u.fname || ' ' || u.lname AS buyer_name, u.phone_number AS buyer_phone,
            b.street, b.city, b.governorate,
            string_agg(oi.qty::text || ' × ' || p.pname || ' (' || s.brand_name || ')', ', '
                       ORDER BY s.brand_name, p.pname) AS items,
            SUM(oi.qty * oi.unit_price) AS my_total
     FROM product_orders o
     JOIN order_items oi ON oi.order_id = o.order_id
     JOIN products p     ON p.pid = oi.pid
     JOIN storefronts s  ON s.store_id = p.store_id AND s.owner_id = $1
     JOIN buyers b       ON b.user_id = o.buyer_id
     JOIN users u        ON u.user_id = o.buyer_id
     WHERE ($2::text IS NULL OR o.status = $2)
     GROUP BY o.order_id, u.user_id, b.user_id
     ORDER BY o.order_date DESC, o.order_id DESC`,
    [req.user.user_id, status || null],
  );
  res.json(rows);
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = z.object({ status: z.enum(['shipped', 'delivered']) }).parse(req.body);
  const id = Number(req.params.id);
  const mine = `EXISTS (SELECT 1 FROM order_items oi
                         JOIN products p    ON p.pid = oi.pid
                         JOIN storefronts s ON s.store_id = p.store_id
                        WHERE oi.order_id = o.order_id AND s.owner_id = $2)`;
  const { rowCount } = await query(
    `UPDATE product_orders o
     SET status = $1::text, delivered_at = CASE WHEN $1::text = 'delivered' THEN now() END
     WHERE o.order_id = $3 AND o.status = ANY($4) AND ${mine}`,
    [status, req.user.user_id, id, movableFrom[status]],
  );
  if (!rowCount) {
    const found = await query(`SELECT 1 FROM product_orders o WHERE o.order_id = $1 AND ${mine}`, [id, req.user.user_id]);
    throw found.rowCount ? new HttpError(400, `This order cannot be marked ${status} right now`) : new HttpError(404, 'Order not found');
  }
  res.status(204).end();
});

// Equipment bookings ----------------------------------------------------------

router.post('/bookings', async (req, res) => {
  const b = booking.parse(req.body);
  const { rows } = await query('SELECT sp_book_equipment($1, $2, $3, $4, $5) AS booking_id',
    [req.user.user_id, b.eid, b.start_time, b.end_time, b.method]);
  res.status(201).json(rows[0]);
});

router.get('/bookings', async (req, res) => {
  const { rows } = await query(
    `SELECT b.booking_id, e.model, t.type_name, w.wname, w.city,
            wu.fname || ' ' || wu.lname AS workshop_owner_name, wu.phone_number AS workshop_owner_phone,
            b.start_time, b.end_time, b.duration, b.total_price, b.status, p.status AS payment_status,
            EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'equipment') AS reviewed
     FROM v_bookings b
     JOIN equipment e       ON e.eid = b.eid
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN payments p   ON p.booking_id = b.booking_id
     WHERE b.business_owner_id = $1
     ORDER BY b.created_at DESC, b.booking_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/bookings/:id/cancel', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      'SELECT status FROM bookings WHERE booking_id = $1 AND business_owner_id = $2 FOR UPDATE', [id, req.user.user_id]);
    if (!rows[0]) throw new HttpError(404, 'Booking not found');
    if (!['pending', 'accepted'].includes(rows[0].status)) throw new HttpError(400, `A ${rows[0].status} booking cannot be cancelled`);
    await c.query(`UPDATE bookings SET status = 'cancelled' WHERE booking_id = $1`, [id]);
    await c.query(`UPDATE availability_slots SET booking_id = NULL, status = 'available' WHERE booking_id = $1`, [id]);
    await c.query(`UPDATE payments SET status = 'refunded' WHERE booking_id = $1 AND status = 'paid'`, [id]);
  });
  res.status(204).end();
});

router.post('/bookings/:id/review', async (req, res) => {
  const id = Number(req.params.id);
  const b = review.parse(req.body);
  const { rows } = await query('SELECT status FROM bookings WHERE booking_id = $1 AND business_owner_id = $2', [id, req.user.user_id]);
  if (!rows[0]) throw new HttpError(404, 'Booking not found');
  if (rows[0].status !== 'completed') throw new HttpError(400, 'You can rate a machine after the booking is completed');
  const ins = await query(
    `INSERT INTO reviews (kind, reviewer_id, booking_id, rating, comment) VALUES ('equipment', $1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING review_id`,
    [req.user.user_id, id, b.rating, b.comment || null],
  );
  if (!ins.rows[0]) throw new HttpError(409, 'You already rated this booking');
  res.status(201).json(ins.rows[0]);
});

// Requests and offers ---------------------------------------------------------

router.get('/recommendations', async (req, res) => {
  const q = recommendations.parse(req.query);
  const { rows } = await query('SELECT * FROM fn_recommend_equipment($1, $2, $3, $4, $5)',
    [q.capability_id, q.quantity, q.max_budget_per_hour ?? null, q.desired_start, q.desired_end]);
  res.json(rows);
});

router.post('/requests', async (req, res) => {
  const b = request.parse(req.body);
  const { rows } = await query(
    `INSERT INTO requests (business_owner_id, request_purpose, type_id, capability_id, equipment_name, description,
                           quantity, unit, max_budget_per_hour, desired_start, desired_end)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING request_id`,
    [req.user.user_id, b.request_purpose, b.type_id ?? null, b.capability_id ?? null, b.equipment_name || null,
      b.description || null, b.quantity ?? null, b.unit || null, b.max_budget_per_hour ?? null, b.desired_start, b.desired_end],
  );
  res.status(201).json(rows[0]);
});

router.get('/requests', async (req, res) => {
  const { rows } = await query(
    `SELECT r.request_id, r.request_purpose, t.type_name, c.operation || ' · ' || c.material AS capability,
            r.equipment_name, r.quantity, r.unit, r.max_budget_per_hour, r.desired_start, r.desired_end,
            r.status, r.created_at,
            COUNT(o.offer_id) FILTER (WHERE o.status = 'pending') AS pending_offers,
            COUNT(o.offer_id) AS total_offers
     FROM requests r
     LEFT JOIN equipment_types t ON t.type_id = r.type_id
     LEFT JOIN capabilities c    ON c.capability_id = r.capability_id
     LEFT JOIN offers o          ON o.request_id = r.request_id
     WHERE r.business_owner_id = $1
     GROUP BY r.request_id, t.type_id, c.capability_id
     ORDER BY r.created_at DESC, r.request_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/requests/:id/close', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      'SELECT status FROM requests WHERE request_id = $1 AND business_owner_id = $2 FOR UPDATE', [id, req.user.user_id]);
    if (!rows[0]) throw new HttpError(404, 'Request not found');
    if (rows[0].status !== 'open') throw new HttpError(400, 'Only open requests can be closed');
    await c.query(`UPDATE requests SET status = 'closed' WHERE request_id = $1`, [id]);
    await c.query(`UPDATE offers SET status = 'rejected' WHERE request_id = $1 AND status = 'pending'`, [id]);
  });
  res.status(204).end();
});

router.get('/requests/:id/offers', async (req, res) => {
  const { rows } = await query(
    `SELECT o.offer_id, e.model, t.type_name, w.wname, w.city,
            wu.fname || ' ' || wu.lname AS workshop_owner_name, wr.rating AS workshop_owner_rating,
            o.proposed_start, o.proposed_end, o.proposed_price_per_hour,
            (EXTRACT(EPOCH FROM o.proposed_end - o.proposed_start) / 3600 * o.proposed_price_per_hour)::NUMERIC(12,2) AS total_price,
            o.message, o.status
     FROM offers o
     JOIN requests r        ON r.request_id = o.request_id
     JOIN equipment e       ON e.eid = o.eid
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN v_workshop_owner_rating wr ON wr.workshop_owner_id = w.owner_id
     WHERE o.request_id = $1 AND r.business_owner_id = $2
     ORDER BY (o.status = 'pending') DESC, o.created_at DESC, o.offer_id DESC`,
    [Number(req.params.id), req.user.user_id],
  );
  res.json(rows);
});

router.post('/offers/:id/accept', async (req, res) => {
  const { method: m } = z.object({ method }).parse(req.body);
  const { rows } = await query('SELECT sp_accept_offer($1, $2, $3) AS booking_id', [req.user.user_id, Number(req.params.id), m]);
  res.json(rows[0]);
});

router.post('/offers/:id/reject', async (req, res) => {
  const { rowCount } = await query(
    `UPDATE offers o SET status = 'rejected' FROM requests r
     WHERE o.offer_id = $1 AND r.request_id = o.request_id AND r.business_owner_id = $2 AND o.status = 'pending'`,
    [Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Pending offer not found');
  res.status(204).end();
});
