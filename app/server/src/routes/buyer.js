import { Router } from 'express';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { ownReviewRoutes } from './reviews.js';
import { validateBuyerOrder, validateBuyerProfile, validateRating } from '../validate.js';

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
  const b = validateBuyerProfile(req.body);
  await tx(async (c) => {
    await c.query(
      'UPDATE users SET fname = $1, lname = $2, phone_number = $3 WHERE user_id = $4',
      [b.fname, b.lname, b.phone_number || null, req.user.user_id],
    );
    await c.query('UPDATE buyers SET street = $1, city = $2, governorate = $3 WHERE user_id = $4',
      [b.street, b.city, b.governorate, req.user.user_id]);
  });
  res.status(204).end();
});

router.post('/orders', async (req, res) => {
  const b = validateBuyerOrder(req.body);
  const pids = [...new Set(b.items.map((i) => i.pid))];
  const { rows: catalogRows } = await query(
    `SELECT p.pid, p.pname, p.is_listed, (u.account_status = 'active') AS seller_active
     FROM products p
     JOIN storefronts s ON s.store_id = p.store_id
     JOIN users u       ON u.user_id = s.owner_id
     WHERE p.pid = ANY($1)`,
    [pids],
  );
  const byPid = new Map(catalogRows.map((r) => [r.pid, r]));
  const unavailableNames = [];
  for (const item of b.items) {
    const p = byPid.get(item.pid);
    if (!p) {
      unavailableNames.push('a removed item');
    } else if (!p.is_listed || !p.seller_active) {
      unavailableNames.push(`“${p.pname}”`);
    }
  }
  if (unavailableNames.length) {
    const unique = [...new Set(unavailableNames)];
    const verb = unique.length === 1 ? 'is' : 'are';
    const pronoun = unique.length === 1 ? 'it' : 'them';
    throw new HttpError(
      409,
      `Cannot place order because ${unique.join(', ')} ${verb} no longer available. Please remove ${pronoun} from your cart.`,
    );
  }

  const { rows } = await query('SELECT sp_place_order($1, $2::jsonb, $3) AS order_id',
    [req.user.user_id, JSON.stringify(b.items), b.method]);
  res.status(201).json(rows[0]);
});

//get all buyer's orders info
//here i sort orders by both date and id for cases were two orders share the same date
router.get('/orders', async (req, res) => {
  const { rows } = await query(
                                `SELECT o.order_id, o.order_date,o.status, o.total_price,

                                (SELECT string_agg(DISTINCT s.brand_name, ', ' ORDER BY s.brand_name)
                                FROM order_items oi
                                JOIN products p ON p.pid = oi.pid
                                JOIN storefronts s ON s.store_id = p.store_id
                                WHERE oi.order_id = o.order_id) AS brands,

                                (SELECT SUM(oi.qty)
                                FROM order_items oi
                                WHERE oi.order_id = o.order_id) AS item_count,
                                
                                EXISTS (
                                          SELECT 1 FROM reviews r
                                          WHERE r.order_id = o.order_id AND r.kind = 'product'
                                        ) AS rated,
                                NOT EXISTS (
                                          SELECT 1 FROM order_items oi
                                          WHERE oi.order_id = o.order_id AND oi.item_status IN ('shipped', 'delivered')
                                        ) AS can_cancel

                                FROM v_orders o
                                WHERE o.buyer_id = $1
                                ORDER BY o.order_date DESC, o.order_id DESC;`,
                                [req.user.user_id],
                              );
  res.json(rows);
});

//getting a buyer's order items and reviews with order id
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
          `SELECT p.pname, s.brand_name, oi.qty, oi.unit_price, oi.item_status, oi.delivered_at AS item_delivered_at, p.image_url
          FROM order_items oi
          JOIN products p    ON p.pid = oi.pid
          JOIN storefronts s ON s.store_id = p.store_id
          WHERE oi.order_id = $1
          ORDER BY s.brand_name, p.pname`,
          [id],
          ),
    query(`SELECT rating, comment FROM reviews WHERE order_id = $1 AND kind = 'product'`, [id]),
  ]);

  //check if there is a review or not
  let review_temp;
if(!rev.rows[0])
{
  review_temp=null; //no review
}
else{
  review_temp=rev.rows[0];
}

  const can_cancel = ['pending', 'paid'].includes(rows[0].status)
    && !items.rows.some((i) => ['shipped', 'delivered'].includes(i.item_status));

  res.json({ ...rows[0],
            can_cancel,
            items: items.rows,
            review: review_temp
          });
});

router.post('/orders/:id/cancel', async (req, res) => {
  await query('CALL sp_cancel_order($1, $2)', [req.user.user_id, Number(req.params.id)]);
  res.status(204).end();
});

router.post('/orders/:id/review', async (req, res) => {
  const id = Number(req.params.id);
  const b = validateRating(req.body);
  const order = await query('SELECT status FROM product_orders WHERE order_id = $1 AND buyer_id = $2', [id, req.user.user_id]);
  if (!order.rows[0]) throw new HttpError(404, 'Order not found');
  if (order.rows[0].status !== 'delivered') throw new HttpError(400, 'You can rate an order only after it is delivered');
  const ins = await query(
    `INSERT INTO reviews (kind, reviewer_id, order_id, rating, comment) VALUES ('product', $1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING review_id`,
    [req.user.user_id, id, b.rating, b.comment || null],
  );
  if (!ins.rows[0]) throw new HttpError(409, 'You already rated this order');
  res.status(201).json(ins.rows[0]);
});

ownReviewRoutes(router, '/orders/:id/review', 'product', 'order_id');
