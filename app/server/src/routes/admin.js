import { Router } from 'express';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import { insertUser } from './auth.js';
import {
  validateAccount,
  validateCapability,
  validateEquipmentType,
  validateComplaintDecision,
  validateComplaintsQuery,
  validateEquipmentListing,
  validateProductListed,
  validateSearchQuery,
  validateUsersQuery,
  validateUserStatus,
} from '../validate.js';

export const router = Router();
router.use(requireAuth, requireRole('admin'));

router.param('id', (req, res, next, v) => {
  next(/^\d{1,9}$/.test(v) ? undefined : new HttpError(404, 'Not found'));
});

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
  const id = Number(req.params.id);
  if (id === req.user.user_id) throw new HttpError(400, 'You cannot change your own status');
  await tx(async (c) => {
    const { rowCount } = await c.query(
      'UPDATE users SET account_status = $1, suspended_until = $2 WHERE user_id = $3',
      [body.account_status, body.suspended_until, id],
    );
    if (!rowCount) throw new HttpError(404, 'User not found');
    if (body.account_status !== 'active') {
      await c.query(
        `UPDATE offers SET status = 'withdrawn'
         WHERE status = 'pending'
           AND eid IN (
             SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
             WHERE w.owner_id = $1
           )`,
        [id],
      );
      if (body.account_status === 'banned') {
        await c.query(
          `UPDATE offers SET status = 'rejected'
           WHERE status = 'pending'
             AND request_id IN (SELECT request_id FROM requests WHERE business_owner_id = $1 AND status = 'open')`,
          [id],
        );
        await c.query(
          `UPDATE requests SET status = 'closed' WHERE business_owner_id = $1 AND status = 'open'`,
          [id],
        );
      }
    }
  });
  res.status(204).end();
});

// Complaints (A4) -------------------------------------------------------------

router.get('/complaints', async (req, res) => {
  const { status } = validateComplaintsQuery(req.query);
  const { rows } = await query(
    `SELECT c.complaint_id, c.type, c.description, c.filed_at, c.status, c.action_taken, c.resolution_note,
            wu.fname || ' ' || wu.lname AS filed_by,
            bu.fname || ' ' || bu.lname AS business_owner_name,
            bu.account_status AS business_owner_status,
            e.model, b.start_time, b.end_time,
            au.fname || ' ' || au.lname AS handled_by
     FROM complaints c
     JOIN bookings b   ON b.booking_id = c.booking_id
     JOIN equipment e  ON e.eid = b.eid
     JOIN workshops w  ON w.workshop_id = e.workshop_id
     JOIN users wu     ON wu.user_id = w.owner_id
     JOIN users bu     ON bu.user_id = b.business_owner_id
     LEFT JOIN users au ON au.user_id = c.admin_id
     WHERE c.status LIKE $1
     ORDER BY (c.status = 'open') DESC, c.filed_at DESC`,
    [status || '%'],
  );
  res.json(rows);
});

// Resolving (upheld) or dismissing; an upheld complaint can also suspend the business owner.
router.patch('/complaints/:id', async (req, res) => {
  const b = validateComplaintDecision(req.body);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT c.status, bk.business_owner_id
       FROM complaints c JOIN bookings bk ON bk.booking_id = c.booking_id
       WHERE c.complaint_id = $1
       -- FOR UPDATE OF c`,
      [Number(req.params.id)],
    );
    if (!rows[0]) throw new HttpError(404, 'Complaint not found');
    if (rows[0].status !== 'open') throw new HttpError(409, 'This complaint has already been handled');
    await c.query(
      'UPDATE complaints SET status = $1, admin_id = $2, action_taken = $3, resolution_note = $4 WHERE complaint_id = $5',
      [b.status, req.user.user_id, b.action_taken, b.resolution_note, Number(req.params.id)],
    );
    if (b.suspend_until) {
      // Never lift a ban or shorten an existing suspension.
      await c.query(
        `UPDATE users SET account_status = 'suspended', suspended_until = $1
         WHERE user_id = $2
           AND (account_status = 'active' OR (account_status = 'suspended' AND suspended_until < $1))`,
        [b.suspend_until, rows[0].business_owner_id],
      );
    }
  });
  res.status(204).end();
});

// Listing moderation (A5) -----------------------------------------------------

router.get('/products', async (req, res) => {
  const { q } = validateSearchQuery(req.query);
  const { rows } = await query(
    `SELECT p.pid, p.pname, p.type, p.image_url, s.brand_name, u.fname || ' ' || u.lname AS owner_name,
            p.price, p.stock_qty, p.is_listed, p.admin_unlisted
     FROM products p
     JOIN storefronts s ON s.store_id = p.store_id
     JOIN users u       ON u.user_id = s.owner_id
     WHERE p.pname ILIKE $1 OR p.type ILIKE $1 OR s.brand_name ILIKE $1 OR u.fname || ' ' || u.lname ILIKE $1
     ORDER BY p.created_at DESC, p.pid DESC`,
    ['%' + q + '%'],
  );
  res.json(rows);
});

router.patch('/products/:id', async (req, res) => {
  const { is_listed } = validateProductListed(req.body);
  const { rowCount } = await query(
    'UPDATE products SET is_listed = $1, admin_unlisted = $2 WHERE pid = $3',
    [is_listed, !is_listed, Number(req.params.id)],
  );
  if (!rowCount) throw new HttpError(404, 'Product not found');
  res.status(204).end();
});

router.get('/equipment', async (req, res) => {
  const { q } = validateSearchQuery(req.query);
  const { rows } = await query(
    `SELECT e.eid, e.model, t.type_name, e.condition, w.wname, w.city, u.fname || ' ' || u.lname AS owner_name,
            e.renting_price_per_hour, e.operational_status, e.status, e.admin_unlisted,
            COALESCE(e.image_url, t.default_image_url) AS image_url
     FROM equipment e
     JOIN equipment_types t ON t.type_id = e.type_id
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN users u           ON u.user_id = w.owner_id
     WHERE e.model ILIKE $1 OR t.type_name ILIKE $1 OR w.wname ILIKE $1 OR w.city ILIKE $1
        OR u.fname || ' ' || u.lname ILIKE $1
     ORDER BY e.created_at DESC, e.eid DESC`,
    ['%' + q + '%'],
  );
  res.json(rows);
});

router.patch('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { status } = validateEquipmentListing(req.body);
  await tx(async (c) => {
    const { rowCount } = await c.query(
      'UPDATE equipment SET status = $1, admin_unlisted = $2 WHERE eid = $3',
      [status, status === 'removed', id],
    );
    if (!rowCount) throw new HttpError(404, 'Equipment not found');
    if (status === 'removed') {
      await c.query(`UPDATE offers SET status = 'withdrawn' WHERE eid = $1 AND status = 'pending'`, [id]);
      const rej = await c.query(
        `UPDATE bookings SET status = 'rejected' WHERE eid = $1 AND status = 'pending' RETURNING booking_id`,
        [id],
      );
      if (rej.rowCount) {
        const bids = rej.rows.map((r) => r.booking_id);
        await c.query(`UPDATE availability_slots SET booking_id = NULL, status = 'available' WHERE booking_id = ANY($1)`, [bids]);
        await c.query(`UPDATE payments SET status = 'refunded' WHERE booking_id = ANY($1) AND status = 'paid'`, [bids]);
      }
    }
  });
  res.status(204).end();
});

// Reference data: machine types and jobs (capabilities) ------------------------

const unique = (msg) => (e) => { throw e.code === '23505' ? new HttpError(409, msg) : e; };

router.get('/equipment-types', async (req, res) => {
  const { rows } = await query(
    `SELECT t.type_id, t.type_name, t.default_image_url,
            (SELECT COUNT(*)::int FROM equipment e WHERE e.type_id = t.type_id AND e.status = 'listed') AS machines,
            (SELECT COUNT(*)::int FROM equipment e WHERE e.type_id = t.type_id) +
            (SELECT COUNT(*)::int FROM requests r WHERE r.type_id = t.type_id) AS uses
     FROM equipment_types t ORDER BY t.type_name`,
  );
  res.json(rows);
});

router.post('/equipment-types', async (req, res) => {
  const b = validateEquipmentType(req.body);
  const { rows } = await query('INSERT INTO equipment_types (type_name, default_image_url) VALUES ($1, $2) RETURNING type_id',
    [b.type_name, b.default_image_url]).catch(unique('This machine type already exists'));
  res.status(201).json(rows[0]);
});

router.put('/equipment-types/:id', async (req, res) => {
  const b = validateEquipmentType(req.body);
  const { rowCount } = await query('UPDATE equipment_types SET type_name = $1, default_image_url = $2 WHERE type_id = $3',
    [b.type_name, b.default_image_url, Number(req.params.id)]).catch(unique('This machine type already exists'));
  if (!rowCount) throw new HttpError(404, 'Machine type not found');
  res.status(204).end();
});

router.delete('/equipment-types/:id', async (req, res) => {
  const id = Number(req.params.id);
  const used = await query(
    `SELECT 1 WHERE EXISTS (SELECT 1 FROM equipment WHERE type_id = $1)
                 OR EXISTS (SELECT 1 FROM requests WHERE type_id = $1)`,
    [id],
  );
  if (used.rowCount) {
    throw new HttpError(409, 'Cannot delete this equipment type because it is currently linked to existing machines or requests.');
  }
  const { rowCount } = await query('DELETE FROM equipment_types WHERE type_id = $1', [id]).catch((e) => {
    throw e.code === '23503'
      ? new HttpError(409, 'Cannot delete this equipment type because it is currently linked to existing machines or requests.')
      : e;
  });
  if (!rowCount) throw new HttpError(404, 'Machine type not found');
  res.status(204).end();
});

router.get('/capabilities', async (req, res) => {
  const { rows } = await query(
    `SELECT c.capability_id, c.operation, c.material,
            (SELECT COUNT(*)::int FROM equipment_capabilities ec WHERE ec.capability_id = c.capability_id) AS machines,
            (SELECT COUNT(*)::int FROM equipment_capabilities ec WHERE ec.capability_id = c.capability_id) +
            (SELECT COUNT(*)::int FROM requests r WHERE r.capability_id = c.capability_id) AS uses
     FROM capabilities c ORDER BY c.operation, c.material`,
  );
  res.json(rows);
});

router.post('/capabilities', async (req, res) => {
  const b = validateCapability(req.body);
  const { rows } = await query('INSERT INTO capabilities (operation, material) VALUES ($1, $2) RETURNING capability_id',
    [b.operation, b.material]).catch(unique('This job already exists'));
  res.status(201).json(rows[0]);
});

router.put('/capabilities/:id', async (req, res) => {
  const b = validateCapability(req.body);
  const { rowCount } = await query('UPDATE capabilities SET operation = $1, material = $2 WHERE capability_id = $3',
    [b.operation, b.material, Number(req.params.id)]).catch(unique('This job already exists'));
  if (!rowCount) throw new HttpError(404, 'Job not found');
  res.status(204).end();
});

router.delete('/capabilities/:id', async (req, res) => {
  const id = Number(req.params.id);
  const used = await query(
    `SELECT 1 WHERE EXISTS (SELECT 1 FROM equipment_capabilities WHERE capability_id = $1)
                 OR EXISTS (SELECT 1 FROM requests WHERE capability_id = $1)`,
    [id],
  );
  if (used.rowCount) {
    throw new HttpError(409, 'Cannot delete this capability because it is currently assigned to existing machines or requests.');
  }
  const { rowCount } = await query('DELETE FROM capabilities WHERE capability_id = $1', [id]).catch((e) => {
    throw e.code === '23503'
      ? new HttpError(409, 'Cannot delete this capability because it is currently assigned to existing machines or requests.')
      : e;
  });
  if (!rowCount) throw new HttpError(404, 'Job not found');
  res.status(204).end();
});
