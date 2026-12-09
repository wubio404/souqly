import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { account, insertUser } from './auth.js';

export const router = Router();
router.use(requireAuth, requireRole('admin'));

router.post('/admins', async (req, res) => {
  const data = account.parse(req.body);
  const admin = await tx(async (c) => {
    const u = await insertUser(c, data, 'admin');
    await c.query('INSERT INTO admins (user_id, created_by) VALUES ($1, $2)', [u.user_id, req.user.user_id]);
    return u;
  });
  res.status(201).json(admin);
});

router.get('/users', async (req, res) => {
  const { q = '', user_type } = req.query;
  const { rows } = await query(
    `SELECT user_id, email, fname || ' ' || lname AS name, phone_number, user_type, account_status, suspended_until, created_at
     FROM users
     WHERE ($1 = '' OR email ILIKE '%' || $1 || '%' OR fname || ' ' || lname ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR user_type = $2)
     ORDER BY created_at DESC LIMIT 200`,
    [q, user_type || null],
  );
  res.json(rows);
});

const statusBody = z.discriminatedUnion('account_status', [
  z.object({ account_status: z.literal('active') }),
  z.object({ account_status: z.literal('banned') }),
  z.object({
    account_status: z.literal('suspended'),
    suspended_until: z.coerce.date().refine((d) => d > new Date(), 'Must be in the future'),
  }),
]);

router.patch('/users/:id/status', async (req, res) => {
  const body = statusBody.parse(req.body);
  const id = Number(req.params.id);
  if (id === req.user.user_id) throw new HttpError(400, 'You cannot change your own status');
  const { rowCount } = await query('UPDATE users SET account_status = $1, suspended_until = $2 WHERE user_id = $3',
    [body.account_status, body.suspended_until ?? null, id]);
  if (!rowCount) throw new HttpError(404, 'User not found');
  res.status(204).end();
});
