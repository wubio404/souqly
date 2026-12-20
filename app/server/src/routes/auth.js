import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query, tx } from '../db.js';
import { checkStatus, clearSession, requireAuth, setSession } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { validateChangePassword, validateLogin, validateSignup, validateUserProfile } from '../validate.js';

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
  const data = validateSignup(req.body);
  const user = await tx(async (c) => {
    const u = await insertUser(c, data, data.user_type);
    if (data.user_type === 'buyer') {
      await c.query('INSERT INTO buyers (user_id, street, city, governorate) VALUES ($1, $2, $3, $4)',
        [u.user_id, data.street, data.city, data.governorate]);
    } else if (data.user_type === 'business_owner') {
      await c.query('INSERT INTO business_owners (user_id) VALUES ($1)', [u.user_id]);
      await c.query('INSERT INTO storefronts (owner_id, brand_name, description, image_url) VALUES ($1, $2, $3, $4)',
        [u.user_id, data.storefront.brand_name, data.storefront.description || null, data.storefront.image_url ?? null]);
    } else {
      const w = data.workshop;
      await c.query('INSERT INTO workshop_owners (user_id) VALUES ($1)', [u.user_id]);
      await c.query(
        `INSERT INTO workshops (owner_id, wname, street, city, governorate, open_time, close_time, working_days, image_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [u.user_id, w.wname, w.street, w.city, w.governorate, w.open_time || '09:00', w.close_time || '17:00', w.working_days || 'Sun-Thu', w.image_url ?? null]);
    }
    return u;
  });
  setSession(res, user);
  res.status(201).json(user);
});

router.post('/login', async (req, res) => {
  const { email, password } = validateLogin(req.body);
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

router.get('/me', requireAuth, async (req, res) => {
  if (req.user.user_type === 'business_owner') {
    const { rows } = await query('SELECT trust_score FROM v_business_owner_trust WHERE business_owner_id = $1', [req.user.user_id]);
    return res.json({ ...req.user, trust_score: rows[0]?.trust_score ?? null });
  }
  res.json(req.user);
});

router.put('/profile', requireAuth, async (req, res) => {
  const b = validateUserProfile(req.body, req.user.user_type);
  await query(
    'UPDATE users SET fname = $1, lname = $2, phone_number = $3 WHERE user_id = $4',
    [b.fname, b.lname, b.phone_number || null, req.user.user_id],
  );
  res.status(204).end();
});

router.post('/change-password', requireAuth, async (req, res) => {
  const body = validateChangePassword(req.body);
  const { rows } = await query('SELECT password_hash FROM users WHERE user_id = $1', [req.user.user_id]);
  if (!(await bcrypt.compare(body.current_password, rows[0].password_hash))) {
    throw new HttpError(400, 'Current password is wrong');
  }
  await query('UPDATE users SET password_hash = $1 WHERE user_id = $2',
    [await bcrypt.hash(body.new_password, 10), req.user.user_id]);
  res.status(204).end();
});
