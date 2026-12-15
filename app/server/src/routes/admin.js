import { Router } from 'express';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { insertUser } from './auth.js';
import { validateAccount, validateUsersQuery, validateUserStatus } from '../validate.js';

export const router = Router();
router.use(requireAuth, requireRole('admin'));

router.post('/admins', async (req, res) => {
  const data = validateAccount(req.body);
  const admin = await tx(async (c) => {
    const u = await insertUser(c, data, 'admin');
    await c.query('INSERT INTO admins (user_id, created_by) VALUES ($1, $2)', [u.user_id, req.user.user_id]);
    return u;
  });
  res.status(201).json(admin);
});

router.get('/users', async (req, res) => {
  const { q, user_type } = validateUsersQuery(req.query);
  const { rows } = await query(
    `SELECT user_id, email, fname || ' ' || lname AS name, phone_number, user_type, account_status, suspended_until, created_at
     FROM users
     WHERE (email ILIKE $1 OR fname || ' ' || lname ILIKE $1)
       AND user_type LIKE $2
     ORDER BY created_at DESC`,
    ['%' + q + '%', user_type || '%'],
  );
  res.json(rows);
});

router.patch('/users/:id/status', async (req, res) => {
  const body = validateUserStatus(req.body);
  if (!/^\d{1,9}$/.test(req.params.id)) throw new HttpError(404, 'User not found');
  const id = Number(req.params.id);
  if (id === req.user.user_id) throw new HttpError(400, 'You cannot change your own status');
  const { rowCount } = await query('UPDATE users SET account_status = $1, suspended_until = $2 WHERE user_id = $3',
    [body.account_status, body.suspended_until, id]);
  if (!rowCount) throw new HttpError(404, 'User not found');
  res.status(204).end();
});
