import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { validateRating } from '../validate.js';

export const router = Router();
router.use(requireAuth);

router.get('/unseen', async (req, res) => {
  const uid = req.user.user_type === 'business_owner' || req.user.user_type === 'workshop_owner'
    ? req.user.user_id
    : null;
  if (!uid) return res.json({ orders: 0, bookings: 0, total: 0 });

  if (req.user.user_type === 'business_owner') {
    const [ordersRes, bookingsRes] = await Promise.all([
      query(
        `SELECT COUNT(DISTINCT r.review_id)::int AS cnt
         FROM reviews r
         JOIN order_items oi ON oi.order_id = r.order_id
         JOIN products p     ON p.pid = oi.pid
         JOIN storefronts s  ON s.store_id = p.store_id
         WHERE r.kind = 'product' AND r.viewed_at IS NULL AND s.owner_id = $1`,
        [uid],
      ),
      query(
        `SELECT COUNT(*)::int AS cnt
         FROM reviews r
         JOIN bookings b ON b.booking_id = r.booking_id
         WHERE r.kind = 'business_owner' AND r.viewed_at IS NULL AND b.business_owner_id = $1`,
        [uid],
      ),
    ]);
    const orders = ordersRes.rows[0]?.cnt ?? 0;
    const bookings = bookingsRes.rows[0]?.cnt ?? 0;
    return res.json({ orders, bookings, total: orders + bookings });
  }

  const bookingsRes = await query(
    `SELECT COUNT(*)::int AS cnt
     FROM reviews r
     JOIN bookings b  ON b.booking_id = r.booking_id
     JOIN equipment e ON e.eid = b.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id
     WHERE r.kind = 'equipment' AND r.viewed_at IS NULL AND w.owner_id = $1`,
    [uid],
  );
  const bookings = bookingsRes.rows[0]?.cnt ?? 0;
  return res.json({ orders: 0, bookings, total: bookings });
});

async function markViewed(req, res) {
  if (!/^\d{1,9}$/.test(req.params.id)) throw new HttpError(404, 'Review not found');
  const id = Number(req.params.id);
  const { rows } = await query(
    `SELECT r.review_id, r.kind, r.order_id, r.booking_id, r.viewed_at
     FROM reviews r
     WHERE r.review_id = $1`,
    [id],
  );
  const rev = rows[0];
  if (!rev) throw new HttpError(404, 'Review not found');

  let allowed = false;
  if (rev.kind === 'product' && req.user.user_type === 'business_owner') {
    const chk = await query(
      `SELECT 1 FROM order_items oi
       JOIN products p ON p.pid = oi.pid
       JOIN storefronts s ON s.store_id = p.store_id
       WHERE oi.order_id = $1 AND s.owner_id = $2
       LIMIT 1`,
      [rev.order_id, req.user.user_id],
    );
    allowed = chk.rowCount > 0;
  } else if (rev.kind === 'business_owner' && req.user.user_type === 'business_owner') {
    const chk = await query(
      'SELECT 1 FROM bookings WHERE booking_id = $1 AND business_owner_id = $2',
      [rev.booking_id, req.user.user_id],
    );
    allowed = chk.rowCount > 0;
  } else if (rev.kind === 'equipment' && req.user.user_type === 'workshop_owner') {
    const chk = await query(
      `SELECT 1 FROM bookings b
       JOIN equipment e ON e.eid = b.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE b.booking_id = $1 AND w.owner_id = $2`,
      [rev.booking_id, req.user.user_id],
    );
    allowed = chk.rowCount > 0;
  }

  if (!allowed) throw new HttpError(403, 'Not allowed to mark this review as viewed');

  const upd = await query(
    'UPDATE reviews SET viewed_at = COALESCE(viewed_at, CURRENT_TIMESTAMP) WHERE review_id = $1 RETURNING viewed_at',
    [id],
  );
  res.json({ review_id: id, viewed_at: upd.rows[0]?.viewed_at ?? null });
}

router.patch('/:id/view', markViewed);
router.post('/:id/view', markViewed);

// Edit or delete the caller's own review. `col` is order_id or booking_id.
export function ownReviewRoutes(routerArg, path, kind, col) {
  routerArg.put(path, async (req, res) => {
    const b = validateRating(req.body);
    const { rowCount } = await query(
      `UPDATE reviews SET rating = $1, comment = $2 WHERE kind = $3 AND ${col} = $4 AND reviewer_id = $5`,
      [b.rating, b.comment || null, kind, Number(req.params.id), req.user.user_id],
    );
    if (!rowCount) throw new HttpError(404, 'Rating not found');
    res.status(204).end();
  });
  routerArg.delete(path, async (req, res) => {
    const { rowCount } = await query(
      `DELETE FROM reviews WHERE kind = $1 AND ${col} = $2 AND reviewer_id = $3`,
      [kind, Number(req.params.id), req.user.user_id],
    );
    if (!rowCount) throw new HttpError(404, 'Rating not found');
    res.status(204).end();
  });
}
