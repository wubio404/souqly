import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { checkStatus, clearSession, requireAuth, setSession } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const password = z.string().min(8, 'Password must be at least 8 characters').max(72);
const text = (max) => z.string().trim().min(1).max(max);
const optional = (max) => z.string().trim().max(max).optional();

export const account = z.object({
  email: z.email().transform((e) => e.toLowerCase()),
  password,
  fname: text(50),
  lname: text(50),
  phone_number: optional(20),
});

const address = { street: text(150), city: text(60), governorate: text(60) };
const time = z.union([z.string().regex(/^\d{2}:\d{2}$/, 'Use HH:MM'), z.literal('')]);

const signup = z.discriminatedUnion('user_type', [
  account.extend({ user_type: z.literal('buyer'), ...address }),
  account.extend({
    user_type: z.literal('business_owner'),
    storefront: z.object({ brand_name: text(80), description: z.string().optional() }),
  }),
  account.extend({
    user_type: z.literal('workshop_owner'),
    workshop: z.object({
      wname: text(100), ...address,
      open_time: time.optional(), close_time: time.optional(), working_days: optional(60),
    }),
  }),
]);

export async function insertUser(client, data, userType) {
  const hash = await bcrypt.hash(data.password, 10);
  const { rows } = await client.query(
    `INSERT INTO users (email, password_hash, fname, lname, phone_number, user_type)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, email, user_type`,
    [data.email, hash, data.fname, data.lname, data.phone_number || null, userType],
  );
  return rows[0];
}

export const router = Router();

router.post('/signup', async (req, res) => {
  const data = signup.parse(req.body);
  const user = await tx(async (c) => {
    const u = await insertUser(c, data, data.user_type);
    if (data.user_type === 'buyer') {
      await c.query('INSERT INTO buyers (user_id, street, city, governorate) VALUES ($1, $2, $3, $4)',
        [u.user_id, data.street, data.city, data.governorate]);
    } else if (data.user_type === 'business_owner') {
      await c.query('INSERT INTO business_owners (user_id) VALUES ($1)', [u.user_id]);
      await c.query('INSERT INTO storefronts (owner_id, brand_name, description) VALUES ($1, $2, $3)',
        [u.user_id, data.storefront.brand_name, data.storefront.description || null]);
    } else {
      const w = data.workshop;
      await c.query('INSERT INTO workshop_owners (user_id) VALUES ($1)', [u.user_id]);
      await c.query(
        `INSERT INTO workshops (owner_id, wname, street, city, governorate, open_time, close_time, working_days)
         VALUES ($1, $2, $3, $4, $5, COALESCE($6::time, '09:00'), COALESCE($7::time, '17:00'), COALESCE($8, 'Sun-Thu'))`,
        [u.user_id, w.wname, w.street, w.city, w.governorate, w.open_time || null, w.close_time || null, w.working_days || null]);
    }
    return u;
  });
  setSession(res, user);
  res.status(201).json(user);
});

router.post('/login', async (req, res) => {
  const { email, password } = z.object({ email: z.string().trim().toLowerCase(), password: z.string().min(1) }).parse(req.body);
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  await checkStatus(user);
  setSession(res, user);
  res.json({ user_id: user.user_id, email: user.email, user_type: user.user_type });
});

router.post('/logout', (req, res) => {
  clearSession(res);
  res.status(204).end();
});

router.get('/me', requireAuth, (req, res) => res.json(req.user));

router.post('/change-password', requireAuth, async (req, res) => {
  const body = z.object({ current_password: z.string().min(1), new_password: password }).parse(req.body);
  const { rows } = await query('SELECT password_hash FROM users WHERE user_id = $1', [req.user.user_id]);
  if (!(await bcrypt.compare(body.current_password, rows[0].password_hash))) {
    throw new HttpError(400, 'Current password is wrong');
  }
  await query('UPDATE users SET password_hash = $1 WHERE user_id = $2',
    [await bcrypt.hash(body.new_password, 10), req.user.user_id]);
  res.status(204).end();
});
