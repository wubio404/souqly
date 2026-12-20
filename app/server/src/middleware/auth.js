import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { HttpError } from './error.js';

const secret = () => process.env.JWT_SECRET || 'dev-secret';
const maxAge = 7 * 24 * 3600 * 1000;

export function setSession(res, user) {
  const token = jwt.sign({ sub: user.user_id, user_type: user.user_type }, secret(), { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', maxAge });
}

export const clearSession = (res) => res.clearCookie('token');

// Rejects banned users and users whose suspension has not ended; lifts expired suspensions.
export async function checkStatus(user) {
  if (user.account_status === 'banned') throw new HttpError(403, 'Your account is banned');
  if (user.account_status === 'suspended') {
    if (new Date(user.suspended_until) > new Date()) {
      throw new HttpError(403, `Your account is suspended until ${new Date(user.suspended_until).toLocaleString()}`);
    }
    await query(`UPDATE users SET account_status = 'active', suspended_until = NULL WHERE user_id = $1`, [user.user_id]);
    user.account_status = 'active';
  }
}

export async function requireAuth(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies?.token ?? '', secret());
  } catch {
    throw new HttpError(401, 'Please log in');
  }
  const { rows } = await query(
    `SELECT user_id, email, fname, lname, phone_number, user_type, account_status, suspended_until
     FROM users WHERE user_id = $1`,
    [payload.sub],
  );
  if (!rows[0]) throw new HttpError(401, 'Please log in');
  try {
    await checkStatus(rows[0]);
  } catch (e) {
    clearSession(res);
    throw e;
  }
  req.user = rows[0];
  next();
}

export const requireRole = (...types) => (req, res, next) => {
  if (!types.includes(req.user.user_type)) throw new HttpError(403, 'Not allowed');
  next();
};
