import { query } from '../db.js';
import { HttpError } from '../middleware/error.js';
import { validateRating } from '../validate.js';

// Edit or delete the caller's own review. `col` is order_id or booking_id.
export function ownReviewRoutes(router, path, kind, col) {
  router.put(path, async (req, res) => {
    const b = validateRating(req.body);
    const { rowCount } = await query(
      `UPDATE reviews SET rating = $1, comment = $2 WHERE kind = $3 AND ${col} = $4 AND reviewer_id = $5`,
      [b.rating, b.comment || null, kind, Number(req.params.id), req.user.user_id],
    );
    if (!rowCount) throw new HttpError(404, 'Rating not found');
    res.status(204).end();
  });
  router.delete(path, async (req, res) => {
    const { rowCount } = await query(
      `DELETE FROM reviews WHERE kind = $1 AND ${col} = $2 AND reviewer_id = $3`,
      [kind, Number(req.params.id), req.user.user_id],
    );
    if (!rowCount) throw new HttpError(404, 'Rating not found');
    res.status(204).end();
  });
}
