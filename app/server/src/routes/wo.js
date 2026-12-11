import { Router } from 'express';
import { z } from 'zod';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const router = Router();
router.use(requireAuth, requireRole('workshop_owner'));
//if the router has an id check it is a 9 digits id if not go to error handler
const validId =(req, res, next, v) => {
    if (!/^\d{1,9}$/.test(v)) {
        next(new HttpError(404, 'Not found'));
    }
    else {
        next();
    }
};
router.param('id', validId);
router.param('capability_id', validId);

const TIMEZONE = 'Africa/Cairo'; // slot times typed by the owner are local to the workshop

const intId = z.int().positive().max(2147483647);
const text = (max) => z.string().trim().min(1).max(max);
const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use HH:MM');
const rating = z.object({ rating: z.int().min(1).max(5), comment: z.string().trim().max(1000).optional() });

const workshop = z.object({
  wname: text(100),
  street: text(150),
  city: text(60),
  governorate: text(60),
  open_time: hhmm.optional(),
  close_time: hhmm.optional(),
  working_days: text(60).optional(),
}).refine((v) => !v.open_time || !v.close_time || v.close_time > v.open_time,
  { message: 'Closing time must be after opening time', path: ['close_time'] });

const equipment = z.object({
  workshop_id: intId,
  type_id: intId,
  model: text(100),
  description: z.string().trim().optional(),
  condition: z.enum(['new', 'good', 'fair']).default('good'),
  renting_price_per_hour: z.number().positive().max(99999999),
  minimum_time_slot: z.int().positive().max(1440),
  operational_status: z.enum(['operational', 'maintenance', 'out_of_service']).default('operational'),
});

const slots = z.object({ from_date: z.iso.date(), to_date: z.iso.date(), start_time: hhmm, end_time: hhmm })
  .refine((v) => v.end_time > v.start_time, { message: 'End must be after start', path: ['end_time'] })
  .refine((v) => v.to_date >= v.from_date, { message: 'To date must not be before from date', path: ['to_date'] })
  .refine((v) => (Date.parse(v.to_date) - Date.parse(v.from_date)) / 864e5 < 90,
    { message: 'Publish at most 90 days at a time', path: ['to_date'] });

const offer = z.object({
  request_id: intId,
  eid: intId,
  proposed_start: z.coerce.date(),
  proposed_end: z.coerce.date(),
  proposed_price_per_hour: z.number().positive().max(99999999),
  message: z.string().trim().max(1000).optional(),
}).refine((v) => v.proposed_end > v.proposed_start, { message: 'End must be after start', path: ['proposed_end'] });

// SQL fragments ---------------------------------------------------------------

// Does machine `e` fit request `r`? (by machine type, or by a job the machine can do)
const fits = `CASE r.request_purpose
                WHEN 'equipment' THEN e.type_id = r.type_id
                ELSE EXISTS (SELECT 1 FROM equipment_capabilities ec WHERE ec.eid = e.eid AND ec.capability_id = r.capability_id)
              END`;

const capabilitiesJson = `COALESCE((SELECT json_agg(json_build_object('capability_id', c.capability_id, 'operation', c.operation,
                                    'material', c.material, 'units_per_hour', ec.units_per_hour) ORDER BY c.operation, c.material)
                           FROM equipment_capabilities ec JOIN capabilities c ON c.capability_id = ec.capability_id
                           WHERE ec.eid = e.eid), '[]'::json)`;

// Workshops -------------------------------------------------------------------

router.get('/workshops', async (req, res) => {
  const { rows } = await query(
    `SELECT w.workshop_id, w.wname, w.street, w.city, w.governorate, w.open_time, w.close_time, w.working_days,
            v.total_equipment, v.available_equipment, v.rented_equipment, v.in_maintenance_equipment,
            v.completed_bookings, v.pending_requests
     FROM workshops w JOIN v_workshop_stats v ON v.workshop_id = w.workshop_id
     WHERE w.owner_id = $1
     ORDER BY w.workshop_id`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/workshops', async (req, res) => {
  const b = workshop.parse(req.body);
  const { rows } = await query(
    `INSERT INTO workshops (owner_id, wname, street, city, governorate, open_time, close_time, working_days)
     VALUES ($1, $2, $3, $4, $5, COALESCE($6::time, '09:00'), COALESCE($7::time, '17:00'), COALESCE($8, 'Sun-Thu'))
     RETURNING workshop_id`,
    [req.user.user_id, b.wname, b.street, b.city, b.governorate, b.open_time ?? null, b.close_time ?? null, b.working_days ?? null],
  );
  res.status(201).json(rows[0]);
});

router.put('/workshops/:id', async (req, res) => {
  const b = workshop.parse(req.body);
  const { rowCount } = await query(
    `UPDATE workshops
     SET wname = $1, street = $2, city = $3, governorate = $4,
         open_time = COALESCE($5::time, open_time), close_time = COALESCE($6::time, close_time),
         working_days = COALESCE($7, working_days)
     WHERE workshop_id = $8 AND owner_id = $9`,
    [b.wname, b.street, b.city, b.governorate, b.open_time ?? null, b.close_time ?? null, b.working_days ?? null,
      Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Workshop not found');
  res.status(204).end();
});

router.delete('/workshops/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query('SELECT workshop_id FROM workshops WHERE owner_id = $1 FOR UPDATE', [req.user.user_id]);
    if (!rows.some((r) => r.workshop_id === id)) throw new HttpError(404, 'Workshop not found');
    if (rows.length === 1) throw new HttpError(400, 'You must keep at least one workshop');
    const used = await c.query(
      'SELECT 1 FROM bookings b JOIN equipment e ON e.eid = b.eid WHERE e.workshop_id = $1 LIMIT 1', [id]);
    if (used.rowCount) throw new HttpError(400, 'This workshop has bookings, so it cannot be deleted');
    // Offers that never became bookings only point at machines that are about to go.
    await c.query('DELETE FROM offers WHERE eid IN (SELECT eid FROM equipment WHERE workshop_id = $1)', [id]);
    await c.query('DELETE FROM workshops WHERE workshop_id = $1', [id]);
  });
  res.status(204).end();
});

// Equipment -------------------------------------------------------------------

router.get('/equipment', async (req, res) => {
  const { rows } = await query(
    `SELECT e.eid, e.workshop_id, w.wname, e.type_id, t.type_name, e.model, e.description, e.condition,
            e.renting_price_per_hour, e.minimum_time_slot, e.operational_status, er.avg_rating,
            ${capabilitiesJson} AS capabilities
     FROM equipment e
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN equipment_types t ON t.type_id = e.type_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE w.owner_id = $1 AND e.status = 'listed'
     ORDER BY w.wname, e.model, e.eid`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/equipment', async (req, res) => {
  const b = equipment.parse(req.body);
  const { rows } = await query(
    `INSERT INTO equipment (workshop_id, type_id, model, description, condition, renting_price_per_hour,
                            minimum_time_slot, operational_status)
     SELECT w.workshop_id, $2::int, $3::varchar, $4::text, $5::varchar, $6::numeric, $7::int, $8::varchar
     FROM workshops w WHERE w.workshop_id = $1 AND w.owner_id = $9
     RETURNING eid`,
    [b.workshop_id, b.type_id, b.model, b.description || null, b.condition, b.renting_price_per_hour,
      b.minimum_time_slot, b.operational_status, req.user.user_id],
  );
  if (!rows[0]) throw new HttpError(404, 'Workshop not found');
  res.status(201).json(rows[0]);
});

router.put('/equipment/:id', async (req, res) => {
  const b = equipment.parse(req.body);
  const { rowCount } = await query(
    `UPDATE equipment e
     SET workshop_id = $1, type_id = $2, model = $3, description = $4, condition = $5,
         renting_price_per_hour = $6, minimum_time_slot = $7, operational_status = $8
     FROM workshops w
     WHERE e.eid = $9 AND e.status = 'listed' AND w.workshop_id = e.workshop_id AND w.owner_id = $10
       AND EXISTS (SELECT 1 FROM workshops n WHERE n.workshop_id = $1 AND n.owner_id = $10)`,
    [b.workshop_id, b.type_id, b.model, b.description || null, b.condition, b.renting_price_per_hour,
      b.minimum_time_slot, b.operational_status, Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Machine or workshop not found');
  res.status(204).end();
});

router.delete('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE e.eid = $1 AND w.owner_id = $2 AND e.status = 'listed' FOR UPDATE OF e`,
      [id, req.user.user_id],
    );
    if (!rows[0]) throw new HttpError(404, 'Machine not found');
    const open = await c.query(`SELECT 1 FROM bookings WHERE eid = $1 AND status IN ('pending', 'accepted') LIMIT 1`, [id]);
    if (open.rowCount) throw new HttpError(400, 'This machine has pending or active bookings, so it cannot be removed yet');
    await c.query(`UPDATE equipment SET status = 'removed' WHERE eid = $1`, [id]);
    await c.query(`UPDATE offers SET status = 'withdrawn' WHERE eid = $1 AND status = 'pending'`, [id]);
  });
  res.status(204).end();
});

router.put('/equipment/:id/capabilities/:capability_id', async (req, res) => {
  const { units_per_hour } = z.object({ units_per_hour: z.number().positive().max(99999999) }).parse(req.body);
  const { rowCount } = await query(
    `INSERT INTO equipment_capabilities (eid, capability_id, units_per_hour)
     SELECT e.eid, $2::int, $3::numeric
     FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
     WHERE e.eid = $1 AND e.status = 'listed' AND w.owner_id = $4
     ON CONFLICT (eid, capability_id) DO UPDATE SET units_per_hour = EXCLUDED.units_per_hour`,
    [Number(req.params.id), Number(req.params.capability_id), units_per_hour, req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Machine not found');
  res.status(204).end();
});

router.delete('/equipment/:id/capabilities/:capability_id', async (req, res) => {
  const { rowCount } = await query(
    `DELETE FROM equipment_capabilities ec USING equipment e, workshops w
     WHERE ec.eid = $1 AND ec.capability_id = $2 AND e.eid = ec.eid AND w.workshop_id = e.workshop_id AND w.owner_id = $3`,
    [Number(req.params.id), Number(req.params.capability_id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Job not found on this machine');
  res.status(204).end();
});

// Availability slots ----------------------------------------------------------

const ownsMachine = (c, eid, uid) => c.query(
  `SELECT 1 FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
   WHERE e.eid = $1 AND w.owner_id = $2 AND e.status = 'listed'`,
  [eid, uid],
);

router.get('/equipment/:id/slots', async (req, res) => {
  const id = Number(req.params.id);
  if (!(await ownsMachine({ query }, id, req.user.user_id)).rowCount) throw new HttpError(404, 'Machine not found');
  const { rows } = await query(
    `SELECT s.slot_id, s.start_time, s.end_time, s.status, bu.fname || ' ' || bu.lname AS booked_by
     FROM availability_slots s
     LEFT JOIN bookings b ON b.booking_id = s.booking_id
     LEFT JOIN users bu   ON bu.user_id = b.business_owner_id
     WHERE s.eid = $1 AND s.start_time > now()
     ORDER BY s.start_time`,
    [id],
  );
  res.json(rows);
});

router.post('/equipment/:id/slots', async (req, res) => {
  const id = Number(req.params.id);
  const b = slots.parse(req.body);
  if (!(await ownsMachine({ query }, id, req.user.user_id)).rowCount) throw new HttpError(404, 'Machine not found');
  // One block per minimum_time_slot, each day in the range. Blocks in the past, or overlapping existing slots, are skipped.
  const { rowCount } = await query(
    `INSERT INTO availability_slots (eid, start_time, end_time)
     SELECT e.eid, s, s + m.slot
     FROM equipment e
     CROSS JOIN LATERAL (SELECT make_interval(mins => e.minimum_time_slot) AS slot) m
     CROSS JOIN generate_series($2::timestamp, $3::timestamp, interval '1 day') AS d
     CROSS JOIN LATERAL generate_series(
       ((d::date + $4::time) AT TIME ZONE $6),
       ((d::date + $5::time) AT TIME ZONE $6) - m.slot,
       m.slot) AS s
     WHERE e.eid = $1 AND s > now()
       AND NOT EXISTS (SELECT 1 FROM availability_slots x
                       WHERE x.eid = e.eid AND x.start_time < s + m.slot AND x.end_time > s)
     ON CONFLICT (eid, start_time) DO NOTHING`,
    [id, b.from_date, b.to_date, b.start_time, b.end_time, TIMEZONE],
  );
  res.status(201).json({ created: rowCount });
});

router.delete('/slots/:id', async (req, res) => {
  const { rowCount } = await query(
    `DELETE FROM availability_slots s USING equipment e, workshops w
     WHERE s.slot_id = $1 AND s.status = 'available' AND e.eid = s.eid AND w.workshop_id = e.workshop_id AND w.owner_id = $2`,
    [Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Free time slot not found');
  res.status(204).end();
});

// Bookings --------------------------------------------------------------------

router.get('/bookings', async (req, res) => {
  const { rows } = await query(
    `SELECT b.booking_id, e.model, w.wname,
            bu.fname || ' ' || bu.lname AS business_owner_name, bu.email AS business_owner_email,
            bu.phone_number AS business_owner_phone, tr.trust_score,
            b.start_time, b.end_time, b.duration, b.total_price, b.status,
            b.offer_id IS NOT NULL AS from_offer,
            EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'business_owner') AS reviewed,
            EXISTS (SELECT 1 FROM complaints c WHERE c.booking_id = b.booking_id) AS complained
     FROM v_bookings b
     JOIN equipment e ON e.eid = b.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $1
     JOIN users bu    ON bu.user_id = b.business_owner_id
     CROSS JOIN LATERAL (SELECT trust_score FROM v_business_owner_trust WHERE business_owner_id = b.business_owner_id) tr
     ORDER BY b.created_at DESC, b.booking_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/bookings/:id/respond', async (req, res) => {
  const { decision } = z.object({ decision: z.enum(['accepted', 'rejected']) }).parse(req.body);
  await query('CALL sp_respond_booking($1, $2, $3)', [req.user.user_id, Number(req.params.id), decision]);
  res.status(204).end();
});

router.post('/bookings/:id/complete', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT b.status FROM bookings b
       JOIN equipment e ON e.eid = b.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE b.booking_id = $1 AND w.owner_id = $2 FOR UPDATE OF b`,
      [id, req.user.user_id],
    );
    if (!rows[0]) throw new HttpError(404, 'Booking not found');
    if (rows[0].status !== 'accepted') throw new HttpError(400, 'Only accepted bookings can be completed');
    await c.query(`UPDATE bookings SET status = 'completed' WHERE booking_id = $1`, [id]);
    await c.query(`UPDATE payments SET status = 'paid', payment_date = now() WHERE booking_id = $1 AND status = 'pending'`, [id]);
  });
  res.status(204).end();
});

// Review and complaint need a completed booking of one of my machines.
const completedBooking = async (id, uid) => {
  const { rows } = await query(
    `SELECT b.status FROM bookings b
     JOIN equipment e ON e.eid = b.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id
     WHERE b.booking_id = $1 AND w.owner_id = $2`,
    [id, uid],
  );
  if (!rows[0]) throw new HttpError(404, 'Booking not found');
  if (rows[0].status !== 'completed') throw new HttpError(400, 'This is only possible after the booking is completed');
};

router.post('/bookings/:id/review', async (req, res) => {
  const id = Number(req.params.id);
  const b = rating.parse(req.body);
  await completedBooking(id, req.user.user_id);
  const ins = await query(
    `INSERT INTO reviews (kind, reviewer_id, booking_id, rating, comment) VALUES ('business_owner', $1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING review_id`,
    [req.user.user_id, id, b.rating, b.comment || null],
  );
  if (!ins.rows[0]) throw new HttpError(409, 'You already rated this business owner for this booking');
  res.status(201).json(ins.rows[0]);
});

router.post('/bookings/:id/complaint', async (req, res) => {
  const id = Number(req.params.id);
  const b = z.object({ type: text(30), description: text(2000) }).parse(req.body);
  await completedBooking(id, req.user.user_id);
  const ins = await query(
    `INSERT INTO complaints (booking_id, type, description) VALUES ($1, $2, $3)
     ON CONFLICT DO NOTHING RETURNING complaint_id`,
    [id, b.type, b.description],
  );
  if (!ins.rows[0]) throw new HttpError(409, 'A complaint was already filed for this booking');
  res.status(201).json(ins.rows[0]);
});

// Requests and offers ---------------------------------------------------------

router.get('/requests', async (req, res) => {
  const { rows } = await query(
    `SELECT r.request_id, r.request_purpose, t.type_name, c.operation || ' · ' || c.material AS capability,
            r.equipment_name, r.description, r.quantity, r.unit, r.max_budget_per_hour, r.desired_start, r.desired_end,
            bu.fname || ' ' || bu.lname AS business_owner_name, tr.trust_score,
            (SELECT o.status FROM offers o
               JOIN equipment oe ON oe.eid = o.eid
               JOIN workshops ow ON ow.workshop_id = oe.workshop_id
              WHERE o.request_id = r.request_id AND ow.owner_id = $1 AND o.status <> 'withdrawn'
              ORDER BY o.created_at DESC, o.offer_id DESC LIMIT 1) AS my_offer_status,
            m.equipment
     FROM requests r
     JOIN users bu ON bu.user_id = r.business_owner_id AND bu.account_status = 'active'
     LEFT JOIN equipment_types t ON t.type_id = r.type_id
     LEFT JOIN capabilities c    ON c.capability_id = r.capability_id
     CROSS JOIN LATERAL (SELECT trust_score FROM v_business_owner_trust WHERE business_owner_id = r.business_owner_id) tr
     JOIN LATERAL (
       SELECT json_agg(json_build_object('eid', e.eid, 'model', e.model) ORDER BY e.model, e.eid) AS equipment
       FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $1
       WHERE e.status = 'listed' AND e.operational_status = 'operational' AND ${fits}
     ) m ON m.equipment IS NOT NULL
     WHERE r.status = 'open'
     ORDER BY r.created_at DESC, r.request_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/offers', async (req, res) => {
  const b = offer.parse(req.body);
  const { rows } = await query(
    `SELECT r.status AS request_status,
            EXISTS (SELECT 1 FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
                    WHERE e.eid = $2 AND w.owner_id = $3 AND e.status = 'listed'
                      AND e.operational_status = 'operational' AND ${fits}) AS machine_ok,
            EXISTS (SELECT 1 FROM offers o JOIN equipment oe ON oe.eid = o.eid
                      JOIN workshops ow ON ow.workshop_id = oe.workshop_id
                    WHERE o.request_id = r.request_id AND ow.owner_id = $3 AND o.status IN ('pending', 'accepted')) AS has_offer,
            (SELECT COUNT(*) > 0 AND COUNT(*) = COUNT(*) FILTER (WHERE s.status = 'available')
                    AND MIN(s.start_time) = $4::timestamptz AND MAX(s.end_time) = $5::timestamptz
                    AND SUM(s.end_time - s.start_time) = $5::timestamptz - $4::timestamptz
             FROM availability_slots s
             WHERE s.eid = $2 AND s.start_time >= $4::timestamptz AND s.end_time <= $5::timestamptz) AS slots_ok
     FROM requests r WHERE r.request_id = $1`,
    [b.request_id, b.eid, req.user.user_id, b.proposed_start, b.proposed_end],
  );
  const r = rows[0];
  if (!r) throw new HttpError(404, 'Request not found');
  if (r.request_status !== 'open') throw new HttpError(400, 'This request is no longer open');
  if (!r.machine_ok) throw new HttpError(400, 'Choose one of your working machines that matches this request');
  if (r.has_offer) throw new HttpError(409, 'You already made an offer on this request');
  if (!r.slots_ok) throw new HttpError(400, 'That time must match free slots you have published for this machine');
  const ins = await query(
    `INSERT INTO offers (request_id, eid, proposed_start, proposed_end, proposed_price_per_hour, message)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING offer_id`,
    [b.request_id, b.eid, b.proposed_start, b.proposed_end, b.proposed_price_per_hour, b.message || null],
  );
  res.status(201).json(ins.rows[0]);
});

router.get('/offers', async (req, res) => {
  const { rows } = await query(
    `SELECT o.offer_id,
            CASE r.request_purpose
              WHEN 'production' THEN r.quantity::text || COALESCE(' ' || r.unit, '') || ' · ' || c.operation || ' · ' || c.material
              ELSE t.type_name || COALESCE(' · ' || r.equipment_name, '')
            END AS request_title,
            bu.fname || ' ' || bu.lname AS business_owner_name, e.model,
            o.proposed_start, o.proposed_end, o.proposed_price_per_hour, o.status
     FROM offers o
     JOIN requests r  ON r.request_id = o.request_id
     JOIN equipment e ON e.eid = o.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $1
     JOIN users bu    ON bu.user_id = r.business_owner_id
     LEFT JOIN equipment_types t ON t.type_id = r.type_id
     LEFT JOIN capabilities c    ON c.capability_id = r.capability_id
     ORDER BY o.created_at DESC, o.offer_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

router.post('/offers/:id/withdraw', async (req, res) => {
  const { rowCount } = await query(
    `UPDATE offers o SET status = 'withdrawn' FROM equipment e, workshops w
     WHERE o.offer_id = $1 AND o.status = 'pending' AND e.eid = o.eid AND w.workshop_id = e.workshop_id AND w.owner_id = $2`,
    [Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Pending offer not found');
  res.status(204).end();
});
