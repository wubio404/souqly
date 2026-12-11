import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const router = Router();

//check if user is logged in and the account is a buyer's account
router.use(requireAuth, requireRole('buyer'));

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

const profile = z.object({
  phone_number: z.string().trim().max(20).optional(),
  street: text(150),
  city: text(60),
  governorate: text(60),
});

const order = z.object({
  items: z.array(z.object({ pid: intId, qty: z.int().positive().max(1000) })).min(1, 'Your cart is empty').max(100),
  method: z.enum(['card', 'cash', 'wallet']),
});

const review = z.object({ rating: z.int().min(1).max(5), comment: z.string().trim().max(1000).optional() });


///////////////////////////////////////////////////////////////////////////////////////////////
router.get('/profile', async (req, res) => {
  const { rows } = await query(
    `SELECT u.fname, u.lname, u.phone_number, b.street, b.city, b.governorate
     FROM users u JOIN buyers b ON b.user_id = u.user_id
     WHERE u.user_id = $1`,
    [req.user.user_id],
  );
  res.json(rows[0]);
});

router.put('/profile', async (req, res) => {
  const b = profile.parse(req.body);
  await tx(async (c) => {
    await c.query('UPDATE users SET phone_number = $1 WHERE user_id = $2', [b.phone_number || null, req.user.user_id]);
    await c.query('UPDATE buyers SET street = $1, city = $2, governorate = $3 WHERE user_id = $4',
      [b.street, b.city, b.governorate, req.user.user_id]);
  });
  res.status(204).end();
});

router.post('/orders', async (req, res) => {
  const b = order.parse(req.body);
  const { rows } = await query('SELECT sp_place_order($1, $2::jsonb, $3) AS order_id',
    [req.user.user_id, JSON.stringify(b.items), b.method]);
  res.status(201).json(rows[0]);
});

router.get('/orders', async (req, res) => {
  const { rows } = await query(
    `SELECT o.order_id, o.order_date, o.status, o.total_price, x.brands, x.item_count,
            EXISTS (SELECT 1 FROM reviews r WHERE r.order_id = o.order_id AND r.kind = 'product') AS rated
     FROM v_orders o
     CROSS JOIN LATERAL (
       SELECT string_agg(DISTINCT s.brand_name, ', ' ORDER BY s.brand_name) AS brands,
              COALESCE(SUM(oi.qty), 0) AS item_count
       FROM order_items oi
       JOIN products p    ON p.pid = oi.pid
       JOIN storefronts s ON s.store_id = p.store_id
       WHERE oi.order_id = o.order_id
     ) x
     WHERE o.buyer_id = $1
     ORDER BY o.order_date DESC, o.order_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.get('/orders/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT o.order_id, o.order_date, o.status, o.delivered_at, o.total_price, p.method, p.status AS payment_status
     FROM v_orders o LEFT JOIN payments p ON p.order_id = o.order_id
     WHERE o.order_id = $1 AND o.buyer_id = $2`,
    [id, req.user.user_id],
  );
  if (!rows[0]) throw new HttpError(404, 'Order not found');
  const [items, rev] = await Promise.all([
    query(
      `SELECT p.pname, s.brand_name, oi.qty, oi.unit_price
       FROM order_items oi
       JOIN products p    ON p.pid = oi.pid
       JOIN storefronts s ON s.store_id = p.store_id
       WHERE oi.order_id = $1
       ORDER BY s.brand_name, p.pname`,
      [id],
    ),
    query(`SELECT rating, comment FROM reviews WHERE order_id = $1 AND kind = 'product'`, [id]),
  ]);
  res.json({ ...rows[0], items: items.rows, review: rev.rows[0] ?? null });
});

router.post('/orders/:id/cancel', async (req, res) => {
  await query('CALL sp_cancel_order($1, $2)', [req.user.user_id, Number(req.params.id)]);
  res.status(204).end();
});

router.post('/orders/:id/review', async (req, res) => {
  const id = Number(req.params.id);
  const b = review.parse(req.body);
  const { rows } = await query('SELECT status FROM product_orders WHERE order_id = $1 AND buyer_id = $2', [id, req.user.user_id]);
  if (!rows[0]) throw new HttpError(404, 'Order not found');
  if (rows[0].status !== 'delivered') throw new HttpError(400, 'You can rate an order after it is delivered');
  const ins = await query(
    `INSERT INTO reviews (kind, reviewer_id, order_id, rating, comment) VALUES ('product', $1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING review_id`,
    [req.user.user_id, id, b.rating, b.comment || null],
  );
  if (!ins.rows[0]) throw new HttpError(409, 'You already rated this order');
  res.status(201).json(ins.rows[0]);
});
