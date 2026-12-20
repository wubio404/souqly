import { Router } from 'express';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { ownReviewRoutes } from './reviews.js';
import {
  validateBoBooking,
  validateBoOrderStatus,
  validateBoOrdersQuery,
  validateBoRequest,
  validatePaymentMethod,
  validateProduct,
  validateProductListed,
  validateRating,
  validateRecommendationsQuery,
  validateStorefront,
} from '../validate.js';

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

const movableFrom = { shipped: ['pending', 'paid'], delivered: ['shipped'] };

// Profile, trust score, reviews & complaints ----------------------------------

router.get('/profile', async (req, res) => {
  const [trust, reviews, complaints] = await Promise.all([
    query(
      `SELECT bookings, completed, cancelled, upheld_complaints, avg_rating, trust_score
       FROM v_business_owner_trust WHERE business_owner_id = $1`,
      [req.user.user_id],
    ),
    query(
      `SELECT r.review_id, r.rating, r.comment, r.created_at,
              wu.fname || ' ' || wu.lname AS reviewer_name, e.model, w.wname
       FROM reviews r
       JOIN bookings b  ON b.booking_id = r.booking_id
       JOIN equipment e ON e.eid = b.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       JOIN users wu    ON wu.user_id = r.reviewer_id
       WHERE r.kind = 'business_owner' AND b.business_owner_id = $1
       ORDER BY r.created_at DESC, r.review_id DESC`,
      [req.user.user_id],
    ),
    query(
      `SELECT c.complaint_id, c.type, c.description, c.filed_at, c.status, c.action_taken, c.resolution_note,
              wu.fname || ' ' || wu.lname AS filed_by, e.model, w.wname
       FROM complaints c
       JOIN bookings b  ON b.booking_id = c.booking_id
       JOIN equipment e ON e.eid = b.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       JOIN users wu    ON wu.user_id = w.owner_id
       WHERE b.business_owner_id = $1
       ORDER BY c.filed_at DESC, c.complaint_id DESC`,
      [req.user.user_id],
    ),
  ]);
  res.json({ ...(trust.rows[0] || {}), reviews: reviews.rows, complaints: complaints.rows });
});

// Storefronts -----------------------------------------------------------------

router.get('/storefronts', async (req, res) => {
  const { rows } = await query(
    `SELECT s.store_id, s.brand_name, s.description,s.image_url, v.listed_products, v.available_products,
            v.out_of_stock_products, v.total_orders
     FROM storefronts s JOIN v_storefront_stats v ON v.store_id = s.store_id
     WHERE s.owner_id = $1
     ORDER BY s.created_at, s.store_id`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/storefronts', async (req, res) => {
  const b = validateStorefront(req.body);
  const { rows } = await query(
    'INSERT INTO storefronts (owner_id, brand_name, description, image_url) VALUES ($1, $2, $3, $4) RETURNING store_id',
    [req.user.user_id, b.brand_name, b.description || null, b.image_url ?? null],
  );
  res.status(201).json(rows[0]);
});

router.put('/storefronts/:id', async (req, res) => {
  const b = validateStorefront(req.body);
  const { rowCount } = await query(
    'UPDATE storefronts SET brand_name = $1, description = $2, image_url = $3 WHERE store_id = $4 AND owner_id = $5',
    [b.brand_name, b.description || null, b.image_url ?? null, Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Brand not found');
  res.status(204).end();
});

router.delete('/storefronts/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      'SELECT store_id FROM storefronts WHERE owner_id = $1 /* FOR UPDATE */',
      [req.user.user_id],
    );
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
  const [products, reviews, orderItems] = await Promise.all([
    query(
      `SELECT pid, pname, type, weight, description, price, stock_qty, is_listed, admin_unlisted, image_url
       FROM products WHERE store_id = $1 ORDER BY pname`,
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
      `SELECT oi.order_id, px.pname
       FROM order_items oi
       JOIN products px ON px.pid = oi.pid
       WHERE px.store_id = $1
       ORDER BY px.pname`,
      [id],
    ),
  ]);
  const namesByOrder = new Map();
  for (const row of orderItems.rows) {
    const list = namesByOrder.get(row.order_id);
    if (list) list.push(row.pname);
    else namesByOrder.set(row.order_id, [row.pname]);
  }
  const reviewList = reviews.rows.map(({ order_id, ...r }) => ({
    ...r,
    ordered_items: namesByOrder.get(order_id) || [],
  }));
  res.json({ brand_name: store.rows[0].brand_name, products: products.rows, reviews: reviewList });
});

// Products --------------------------------------------------------------------

router.put('/products', async (req, res) => {
  const b = validateProduct(req.body);
  const { rows } = await query('SELECT sp_upsert_product($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) AS pid', [
    req.user.user_id, b.store_id,  b.pid ?? null,b.pname, b.type || null, b.weight ?? null,
    b.description || null, b.price, b.stock_qty,b.image_url ?? null,
  ]);
  res.json(rows[0]);
});

router.patch('/products/:id', async (req, res) => {
  const pid = Number(req.params.id);
  const { is_listed } = validateProductListed(req.body);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT p.admin_unlisted
       FROM products p JOIN storefronts s ON s.store_id = p.store_id
       WHERE p.pid = $1 AND s.owner_id = $2`,
      [pid, req.user.user_id],
    );
    if (!rows[0]) throw new HttpError(404, 'Product not found');
    if (is_listed && rows[0].admin_unlisted) {
      throw new HttpError(403, 'This product was unlisted by an administrator and can only be re-listed by an admin.');
    }
    await c.query(
      'UPDATE products SET is_listed = $1, admin_unlisted = false WHERE pid = $2',
      [is_listed, pid],
    );
  });
  res.status(204).end();
});

// Buyer orders containing my products -----------------------------------------

router.get('/orders', async (req, res) => {
  const { status } = validateBoOrdersQuery(req.query);
  const { rows } = await query(
    `SELECT * FROM (
       SELECT o.order_id, o.order_date, o.status AS overall_status,
              CASE
                WHEN BOOL_AND(oi.item_status = 'cancelled') THEN 'cancelled'
                WHEN BOOL_AND(oi.item_status = 'delivered') THEN 'delivered'
                WHEN BOOL_AND(oi.item_status IN ('shipped', 'delivered')) THEN 'shipped'
                WHEN BOOL_AND(oi.item_status = 'paid') THEN 'paid'
                ELSE 'pending'
              END AS status,
              (SELECT COUNT(DISTINCT p2.store_id)
               FROM order_items oi2 JOIN products p2 ON p2.pid = oi2.pid
               WHERE oi2.order_id = o.order_id) AS total_brands,
              u.fname || ' ' || u.lname AS buyer_name, u.phone_number AS buyer_phone,
              b.street, b.city, b.governorate,
              string_agg(oi.qty::text || ' × ' || p.pname || ' (' || s.brand_name || ')', ', '
                         ORDER BY s.brand_name, p.pname) AS items,
              SUM(oi.qty * oi.unit_price) AS my_total,
              r.review_id AS buyer_review_id, r.rating AS buyer_rating, r.comment AS buyer_comment,
              r.viewed_at AS buyer_review_viewed_at
       FROM product_orders o
       JOIN order_items oi ON oi.order_id = o.order_id
       JOIN products p     ON p.pid = oi.pid
       JOIN storefronts s  ON s.store_id = p.store_id AND s.owner_id = $1
       JOIN buyers b       ON b.user_id = o.buyer_id
       JOIN users u        ON u.user_id = o.buyer_id
       LEFT JOIN reviews r ON r.order_id = o.order_id AND r.kind = 'product'
       GROUP BY o.order_id, u.user_id, b.user_id, r.review_id
     ) sub
     WHERE ($2::text IS NULL OR sub.status = $2)
     ORDER BY sub.order_date DESC, sub.order_id DESC`,
    [req.user.user_id, status || null],
  );
  res.json(rows);
});

router.patch('/orders/:id/status', async (req, res) => {
  const { status } = validateBoOrderStatus(req.body);
  const id = Number(req.params.id);
  await tx(async (c) => {
    const upd = await c.query(
      `UPDATE order_items oi
       SET item_status = $1::text,
           delivered_at = CASE WHEN $1::text = 'delivered' THEN now() ELSE NULL END
       FROM products p, storefronts s
       WHERE oi.order_id = $3
         AND p.pid = oi.pid
         AND s.store_id = p.store_id
         AND s.owner_id = $2
         AND oi.item_status = ANY($4)`,
      [status, req.user.user_id, id, movableFrom[status]],
    );
    if (!upd.rowCount) {
      const found = await c.query(
        `SELECT 1 FROM order_items oi
         JOIN products p ON p.pid = oi.pid
         JOIN storefronts s ON s.store_id = p.store_id
         WHERE oi.order_id = $1 AND s.owner_id = $2`,
        [id, req.user.user_id],
      );
      throw found.rowCount
        ? new HttpError(400, `Your items in this order cannot be marked ${status} right now`)
        : new HttpError(404, 'Order not found');
    }

    const { rows: allItems } = await c.query(
      'SELECT item_status FROM order_items WHERE order_id = $1',
      [id],
    );
    const allDelivered = allItems.every((i) => i.item_status === 'delivered');
    const allShippedOrDelivered = allItems.every((i) => ['shipped', 'delivered'].includes(i.item_status));
    if (allDelivered) {
      await c.query(
        `UPDATE product_orders SET status = 'delivered', delivered_at = now() WHERE order_id = $1`,
        [id],
      );
    } else if (allShippedOrDelivered) {
      await c.query(
        `UPDATE product_orders SET status = 'shipped', delivered_at = NULL WHERE order_id = $1`,
        [id],
      );
    }
  });
  res.status(204).end();
});

// Equipment bookings ----------------------------------------------------------

router.post('/bookings', async (req, res) => {
  const b = validateBoBooking(req.body);
  const { rows } = await query('SELECT sp_book_equipment($1, $2, $3, $4, $5) AS booking_id',
    [req.user.user_id, b.eid, b.start_time, b.end_time, b.method]);
  res.status(201).json(rows[0]);
});

router.get('/bookings', async (req, res) => {
  const { rows } = await query(
    `SELECT b.booking_id, e.model, t.type_name, w.wname, w.city,
            wu.fname || ' ' || wu.lname AS workshop_owner_name, wu.phone_number AS workshop_owner_phone,
            b.start_time, b.end_time, b.duration, b.total_price, b.status, p.status AS payment_status,
            EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'equipment') AS reviewed,
            (SELECT r.rating FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'equipment') AS my_rating,
            (SELECT r.comment FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'equipment') AS my_comment,
            rr.review_id AS received_review_id, rr.rating AS received_rating, rr.comment AS received_comment,
            rr.viewed_at AS received_review_viewed_at
     FROM v_bookings b
     JOIN equipment e       ON e.eid = b.eid
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users wu          ON wu.user_id = w.owner_id
     LEFT JOIN payments p   ON p.booking_id = b.booking_id
     LEFT JOIN reviews rr   ON rr.booking_id = b.booking_id AND rr.kind = 'business_owner'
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
      'SELECT status FROM bookings WHERE booking_id = $1 AND business_owner_id = $2 /* FOR UPDATE */', [id, req.user.user_id]);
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
  const b = validateRating(req.body);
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
  const q = validateRecommendationsQuery(req.query);
  const { rows } = await query('SELECT * FROM fn_recommend_equipment($1, $2, $3, $4, $5)',
    [q.capability_id, q.quantity, q.max_budget_per_hour ?? null, q.desired_start, q.desired_end]);
  res.json(rows);
});

router.post('/requests', async (req, res) => {
  const b = validateBoRequest(req.body);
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
    `SELECT r.request_id, r.request_purpose, r.type_id, r.capability_id, t.type_name,
            c.operation || ' · ' || c.material AS capability, r.description, r.equipment_name, r.quantity, r.unit, r.max_budget_per_hour, r.desired_start, r.desired_end,
            r.status, r.created_at,
            (SELECT COUNT(*) FROM offers o2 WHERE o2.request_id = r.request_id AND o2.status = 'pending') AS pending_offers,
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

router.put('/requests/:id', async (req, res) => {
  const id = Number(req.params.id);
  const b = validateBoRequest(req.body);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT r.status, EXISTS (SELECT 1 FROM offers o WHERE o.request_id = r.request_id) AS has_offers
       FROM requests r
       WHERE r.request_id = $1 AND r.business_owner_id = $2`,
      [id, req.user.user_id],
    );
    if (!rows[0]) throw new HttpError(404, 'Request not found');
    if (rows[0].status === 'closed') throw new HttpError(400, 'Closed requests cannot be edited.');
    if (rows[0].status !== 'open') throw new HttpError(400, 'Only open requests can be edited.');
    if (rows[0].has_offers) {
      throw new HttpError(409, 'This request cannot be edited because workshops have already submitted offers.');
    }
    await c.query(
      `UPDATE requests SET request_purpose = $3, type_id = $4, capability_id = $5, equipment_name = $6, description = $7,
                           quantity = $8, unit = $9, max_budget_per_hour = $10, desired_start = $11, desired_end = $12
       WHERE request_id = $1 AND business_owner_id = $2 AND status = 'open'`,
      [id, req.user.user_id, b.request_purpose, b.type_id ?? null, b.capability_id ?? null,
        b.equipment_name || null, b.description || null, b.quantity ?? null, b.unit || null, b.max_budget_per_hour ?? null,
        b.desired_start, b.desired_end],
    );
  });
  res.status(204).end();
});

router.post('/requests/:id/close', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      'SELECT status FROM requests WHERE request_id = $1 AND business_owner_id = $2 /* FOR UPDATE */', [id, req.user.user_id]);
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
     WHERE o.request_id = $1
       AND r.business_owner_id = $2
       AND NOT (o.status = 'pending' AND wu.account_status <> 'active')
     ORDER BY (o.status = 'pending') DESC, o.created_at DESC, o.offer_id DESC`,
    [Number(req.params.id), req.user.user_id],
  );
  res.json(rows);
});

router.post('/offers/:id/accept', async (req, res) => {
  const { method: m } = validatePaymentMethod(req.body);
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

ownReviewRoutes(router, '/bookings/:id/review', 'equipment', 'booking_id');
