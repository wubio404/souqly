import { Router } from 'express';
import { query, tx } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';
import {
  TIMEZONE,
  dateWeekday,
  fitsWorkshopSchedule,
  formatWorkingDays,
  hhmm,
  parseWorkingDays,
  toMinutes,
} from '../schedule.js';
import { ownReviewRoutes } from './reviews.js';
import {
  validateBookingDecision,
  validateCapabilityRate,
  validateComplaint,
  validateEquipment,
  validateEquipmentListing,
  validateOffer,
  validateOfferEdit,
  validateRating,
  validateSlotEdit,
  validateSlots,
  validateWorkshop,
} from '../validate.js';

export const router = Router();
router.use(requireAuth, requireRole('workshop_owner'));
//if the router has an id check it is a 9 digits id if not go to error handler
const validId = (req, res, next, v) => {
  if (!/^\d{1,9}$/.test(v)) {
    next(new HttpError(404, 'Not found'));
  } else {
    next();
  }
};
router.param('id', validId);
router.param('capability_id', validId);

// Helpers ---------------------------------------------------------------------

const pad2 = (n) => String(n).padStart(2, '0');
const formatHhmm = (mins) => `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;

function eachDate(fromDate, toDate) {
  const dates = [];
  const cur = new Date(`${fromDate}T00:00:00Z`);
  const end = new Date(`${toDate}T00:00:00Z`);
  while (cur <= end) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

const ownsMachine = (c, eid, uid) => c.query(
  `SELECT e.minimum_time_slot, w.workshop_id, w.wname, w.open_time, w.close_time, w.working_days
   FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
   WHERE e.eid = $1 AND w.owner_id = $2 AND e.status = 'listed'`,
  [eid, uid],
);

// SQL fragments ---------------------------------------------------------------

// Does machine `e` fit request `r`? (by machine type, or by a job the machine can do)
const fits = `(
  (r.request_purpose = 'equipment' AND e.type_id = r.type_id)
  OR (r.request_purpose <> 'equipment' AND EXISTS (
    SELECT 1 FROM equipment_capabilities ec WHERE ec.eid = e.eid AND ec.capability_id = r.capability_id
  ))
)`;

// Workshops -------------------------------------------------------------------

router.get('/workshops', async (req, res) => {
  const { rows } = await query(
    `SELECT w.workshop_id, w.wname, w.street, w.city, w.governorate, w.open_time, w.close_time, w.working_days,w.image_url,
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
  const b = validateWorkshop(req.body);
  const workingDays = formatWorkingDays(b.working_days || 'Sun-Thu');
  if (!workingDays) throw new HttpError(400, 'Select at least one valid working day.');
  const { rows } = await query(
    `INSERT INTO workshops (owner_id, wname, street, city, governorate, open_time, close_time, working_days, image_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING workshop_id`,
    [
      req.user.user_id,
      b.wname,
      b.street,
      b.city,
      b.governorate,
      b.open_time || '09:00',
      b.close_time || '17:00',
      workingDays,
      b.image_url ?? null,
    ],
  );
  res.status(201).json(rows[0]);
});

router.put('/workshops/:id', async (req, res) => {
  const id = Number(req.params.id);
  const b = validateWorkshop(req.body);
  await tx(async (c) => {
    const existing = await c.query(
      'SELECT open_time, close_time, working_days FROM workshops WHERE workshop_id = $1 AND owner_id = $2',
      [id, req.user.user_id],
    );
    if (!existing.rows[0]) throw new HttpError(404, 'Workshop not found');
    const prev = existing.rows[0];
    const nextOpen = hhmm(b.open_time ?? prev.open_time);
    const nextClose = hhmm(b.close_time ?? prev.close_time);
    const nextDays = b.working_days !== undefined ? formatWorkingDays(b.working_days) : formatWorkingDays(prev.working_days);
    if (!nextDays) throw new HttpError(400, 'Select at least one valid working day.');
    if (nextClose <= nextOpen) throw new HttpError(400, 'Closing time must be after opening time');

    const prevOpen = hhmm(prev.open_time);
    const prevClose = hhmm(prev.close_time);
    const prevDays = formatWorkingDays(prev.working_days);
    const scheduleChanged = nextOpen !== prevOpen || nextClose !== prevClose || nextDays !== prevDays;

    if (scheduleChanged) {
      const nextSchedule = { open_time: nextOpen, close_time: nextClose, working_days: nextDays };
      const windowMins = toMinutes(nextClose) - toMinutes(nextOpen);

      const maxSlotRes = await c.query(
        `SELECT MAX(minimum_time_slot) AS max_slot FROM equipment WHERE workshop_id = $1 AND status = 'listed'`,
        [id],
      );
      const maxSlot = Number(maxSlotRes.rows[0]?.max_slot || 0);
      if (maxSlot > windowMins) {
        throw new HttpError(
          400,
          `Daily open window (${windowMins} min) cannot be shorter than your machines' largest minimum booking slot (${maxSlot} min).`,
        );
      }

      const [bookedRes, offersRes, bookingsRes, freeRes] = await Promise.all([
        c.query(
          `SELECT s.start_time, s.end_time FROM availability_slots s
           JOIN equipment e ON e.eid = s.eid
           WHERE e.workshop_id = $1 AND s.status = 'booked' AND s.end_time > now()`,
          [id],
        ),
        c.query(
          `SELECT o.proposed_start AS start_time, o.proposed_end AS end_time FROM offers o
           JOIN equipment e ON e.eid = o.eid
           WHERE e.workshop_id = $1 AND o.status = 'pending' AND o.proposed_end > now()`,
          [id],
        ),
        c.query(
          `SELECT bk.start_time, bk.end_time FROM bookings bk
           JOIN equipment e ON e.eid = bk.eid
           WHERE e.workshop_id = $1 AND bk.status IN ('pending', 'accepted') AND bk.end_time > now()`,
          [id],
        ),
        c.query(
          `SELECT s.start_time, s.end_time FROM availability_slots s
           JOIN equipment e ON e.eid = s.eid
           WHERE e.workshop_id = $1 AND s.status = 'available' AND s.end_time > now()`,
          [id],
        ),
      ]);

      const committedConflicts = [...bookedRes.rows, ...offersRes.rows, ...bookingsRes.rows].filter(
        (r) => !fitsWorkshopSchedule(r.start_time, r.end_time, nextSchedule),
      ).length;
      if (committedConflicts > 0) {
        throw new HttpError(
          409,
          `Cannot update schedule: ${committedConflicts} upcoming booking(s), booked slot(s), or pending offer(s) fall outside ${nextOpen}–${nextClose} (${nextDays}).`,
        );
      }

      const freeConflicts = freeRes.rows.filter(
        (r) => !fitsWorkshopSchedule(r.start_time, r.end_time, nextSchedule),
      ).length;
      if (freeConflicts > 0) {
        throw new HttpError(
          409,
          `Cannot update schedule: ${freeConflicts} future free slot(s) fall outside ${nextOpen}–${nextClose} (${nextDays}). Remove or edit those slots first.`,
        );
      }
    }

    await c.query(
      `UPDATE workshops
       SET wname = $1, street = $2, city = $3, governorate = $4,
           open_time = $5, close_time = $6, working_days = $7, image_url = $8
       WHERE workshop_id = $9 AND owner_id = $10`,
      [
        b.wname,
        b.street,
        b.city,
        b.governorate,
        nextOpen,
        nextClose,
        nextDays,
        b.image_url ?? null,
        id,
        req.user.user_id,
      ],
    );
  });
  res.status(204).end();
});

router.delete('/workshops/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await c.query('SELECT workshop_id FROM workshops WHERE owner_id = $1', [req.user.user_id]);
    if (!rows.some((r) => r.workshop_id === id)) throw new HttpError(404, 'Workshop not found');
    if (rows.length === 1) throw new HttpError(400, 'You must keep at least one workshop');
    const used = await c.query(
      'SELECT b.booking_id FROM bookings b JOIN equipment e ON e.eid = b.eid WHERE e.workshop_id = $1', [id]);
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
    `SELECT e.eid, e.workshop_id, w.wname, w.open_time, w.close_time, w.working_days,
            e.type_id, t.type_name, e.model, e.description, e.condition,
            e.renting_price_per_hour, e.minimum_time_slot, e.operational_status, e.status, e.admin_unlisted, er.avg_rating,
            COALESCE(e.image_url, t.default_image_url) AS image_url, e.image_url AS custom_image_url, t.default_image_url
     FROM equipment e
     JOIN workshops w       ON w.workshop_id = e.workshop_id
     JOIN equipment_types t ON t.type_id = e.type_id
     LEFT JOIN v_equipment_rating er ON er.eid = e.eid
     WHERE w.owner_id = $1
     ORDER BY (e.status = 'listed') DESC, w.wname, e.model, e.eid`,
    [req.user.user_id],
  );
  if (!rows.length) return res.json([]);

  const eids = rows.map((r) => r.eid);
  const placeholders = eids.map((_, i) => `$${i + 1}`).join(', ');
  const caps = await query(
    `SELECT ec.eid, c.capability_id, c.operation, c.material, ec.units_per_hour
     FROM equipment_capabilities ec
     JOIN capabilities c ON c.capability_id = ec.capability_id
     WHERE ec.eid IN (${placeholders})
     ORDER BY c.operation, c.material`,
    eids,
  );
  const byEid = new Map();
  for (const c of caps.rows) {
    const item = { capability_id: c.capability_id, operation: c.operation, material: c.material, units_per_hour: c.units_per_hour };
    const list = byEid.get(c.eid);
    if (list) list.push(item);
    else byEid.set(c.eid, [item]);
  }
  for (const row of rows) {
    row.capabilities = byEid.get(row.eid) || [];
  }
  res.json(rows);
});

router.post('/equipment', async (req, res) => {
  const b = validateEquipment(req.body);
  const ws = await query(
    'SELECT workshop_id, wname, open_time, close_time FROM workshops WHERE workshop_id = $1 AND owner_id = $2',
    [b.workshop_id, req.user.user_id],
  );
  if (!ws.rows[0]) throw new HttpError(404, 'Workshop not found');
  const windowMins = toMinutes(ws.rows[0].close_time) - toMinutes(ws.rows[0].open_time);
  if (b.minimum_time_slot > windowMins) {
    throw new HttpError(
      400,
      `Minimum booking slot (${b.minimum_time_slot} min) cannot exceed ${ws.rows[0].wname}'s daily open window (${windowMins} min).`,
    );
  }
  const { rows } = await query(
    `INSERT INTO equipment (workshop_id, type_id, model, description, condition, renting_price_per_hour,
                        minimum_time_slot, operational_status, image_url)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING eid`,
    [b.workshop_id, b.type_id, b.model, b.description || null, b.condition, b.renting_price_per_hour,
      b.minimum_time_slot, b.operational_status, b.image_url ?? null],
  );
  res.status(201).json(rows[0]);
});

router.put('/equipment/:id', async (req, res) => {
  const eid = Number(req.params.id);
  const b = validateEquipment(req.body);
  await tx(async (c) => {
    const [curRes, targetWsRes] = await Promise.all([
      c.query(
        `SELECT e.workshop_id, e.minimum_time_slot, e.operational_status
         FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
         WHERE e.eid = $1 AND w.owner_id = $2`,
        [eid, req.user.user_id],
      ),
      c.query(
        `SELECT workshop_id, wname, open_time, close_time, working_days
         FROM workshops WHERE workshop_id = $1 AND owner_id = $2`,
        [b.workshop_id, req.user.user_id],
      ),
    ]);
    if (!curRes.rows[0] || !targetWsRes.rows[0]) {
      throw new HttpError(404, 'Machine or workshop not found');
    }

    const cur = curRes.rows[0];
    const targetWs = targetWsRes.rows[0];
    const windowMins = toMinutes(targetWs.close_time) - toMinutes(targetWs.open_time);
    if (b.minimum_time_slot > windowMins) {
      throw new HttpError(
        400,
        `Minimum booking slot (${b.minimum_time_slot} min) cannot exceed ${targetWs.wname}'s daily open window (${windowMins} min).`,
      );
    }

    if (b.operational_status !== 'operational') {
      const openBookings = await c.query(
        `SELECT COUNT(*)::int AS cnt FROM bookings
         WHERE eid = $1 AND status IN ('pending', 'accepted') AND end_time > now()`,
        [eid],
      );
      if (openBookings.rows[0].cnt > 0) {
        throw new HttpError(
          409,
          `Cannot mark this machine as ${b.operational_status.replaceAll('_', ' ')} while it has ${openBookings.rows[0].cnt} pending or upcoming booking(s).`,
        );
      }
      await c.query(`UPDATE offers SET status = 'withdrawn' WHERE eid = $1 AND status = 'pending'`, [eid]);
    }

    if (b.workshop_id !== cur.workshop_id) {
      const [slotsRes, bookingsRes, offersRes] = await Promise.all([
        c.query(
          `SELECT start_time, end_time FROM availability_slots
           WHERE eid = $1 AND status IN ('available', 'booked') AND end_time > now()`,
          [eid],
        ),
        c.query(
          `SELECT start_time, end_time FROM bookings
           WHERE eid = $1 AND status IN ('pending', 'accepted') AND end_time > now()`,
          [eid],
        ),
        c.query(
          `SELECT proposed_start AS start_time, proposed_end AS end_time FROM offers
           WHERE eid = $1 AND status = 'pending' AND proposed_end > now()`,
          [eid],
        ),
      ]);
      const conflicts = [...slotsRes.rows, ...bookingsRes.rows, ...offersRes.rows].filter(
        (r) => !fitsWorkshopSchedule(r.start_time, r.end_time, targetWs),
      ).length;
      if (conflicts > 0) {
        throw new HttpError(
          409,
          `Cannot move machine to ${targetWs.wname}: ${conflicts} upcoming slot(s), booking(s), or pending offer(s) fall outside its schedule (${hhmm(targetWs.open_time)}–${hhmm(targetWs.close_time)}, ${targetWs.working_days}).`,
        );
      }
    }

    if (b.minimum_time_slot > cur.minimum_time_slot) {
      const shortRes = await c.query(
        `SELECT COUNT(*)::int AS cnt FROM availability_slots
         WHERE eid = $1 AND status = 'available' AND end_time > now()
           AND EXTRACT(EPOCH FROM (end_time - start_time)) / 60 < $2`,
        [eid, b.minimum_time_slot],
      );
      if (shortRes.rows[0].cnt > 0) {
        throw new HttpError(
          409,
          `Cannot raise minimum booking slot to ${b.minimum_time_slot} min because ${shortRes.rows[0].cnt} future free slot(s) are shorter than ${b.minimum_time_slot} min.`,
        );
      }
    }

    await c.query(
      `UPDATE equipment
       SET workshop_id = $1, type_id = $2, model = $3, description = $4, condition = $5,
           renting_price_per_hour = $6, minimum_time_slot = $7, operational_status = $8, image_url = $9
       WHERE eid = $10`,
      [b.workshop_id, b.type_id, b.model, b.description || null, b.condition, b.renting_price_per_hour,
        b.minimum_time_slot, b.operational_status, b.image_url ?? null, eid],
    );
  });
  res.status(204).end();
});

router.patch('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { status } = validateEquipmentListing(req.body);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT e.status, e.admin_unlisted
       FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE e.eid = $1 AND w.owner_id = $2`,
      [id, req.user.user_id],
    );
    if (!rows[0]) throw new HttpError(404, 'Machine not found');
    if (status === 'listed' && rows[0].admin_unlisted) {
      throw new HttpError(403, 'This machine was unlisted by an administrator and can only be re-listed by an admin.');
    }
    if (status === 'removed') {
      const open = await c.query(`SELECT booking_id FROM bookings WHERE eid = $1 AND status IN ('pending', 'accepted')`, [id]);
      if (open.rowCount) {
        throw new HttpError(409, 'This machine has pending or active bookings, so it cannot be unlisted until they are resolved.');
      }
      await c.query(`UPDATE offers SET status = 'withdrawn' WHERE eid = $1 AND status = 'pending'`, [id]);
    }
    await c.query(`UPDATE equipment SET status = $1, admin_unlisted = false WHERE eid = $2`, [status, id]);
  });
  res.status(204).end();
});

router.delete('/equipment/:id', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rows } = await ownsMachine(c, id, req.user.user_id);
    if (!rows[0]) throw new HttpError(404, 'Machine not found');
    const open = await c.query(`SELECT booking_id FROM bookings WHERE eid = $1 AND status IN ('pending', 'accepted')`, [id]);
    if (open.rowCount) throw new HttpError(409, 'This machine has pending or active bookings, so it cannot be removed yet');
    await c.query(`UPDATE equipment SET status = 'removed', admin_unlisted = false WHERE eid = $1`, [id]);
    await c.query(`UPDATE offers SET status = 'withdrawn' WHERE eid = $1 AND status = 'pending'`, [id]);
  });
  res.status(204).end();
});

router.put('/equipment/:id/capabilities/:capability_id', async (req, res) => {
  const eid = Number(req.params.id);
  const capabilityId = Number(req.params.capability_id);
  const { units_per_hour } = validateCapabilityRate(req.body);
  await tx(async (c) => {
    if (!(await ownsMachine(c, eid, req.user.user_id)).rowCount) throw new HttpError(404, 'Machine not found');
    const upd = await c.query(
      'UPDATE equipment_capabilities SET units_per_hour = $1 WHERE eid = $2 AND capability_id = $3',
      [units_per_hour, eid, capabilityId],
    );
    if (!upd.rowCount) {
      await c.query(
        'INSERT INTO equipment_capabilities (eid, capability_id, units_per_hour) VALUES ($1, $2, $3)',
        [eid, capabilityId, units_per_hour],
      );
    }
  });
  res.status(204).end();
});

router.delete('/equipment/:id/capabilities/:capability_id', async (req, res) => {
  const { rowCount } = await query(
    `DELETE FROM equipment_capabilities
     WHERE eid = $1 AND capability_id = $2
       AND eid IN (SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id WHERE w.owner_id = $3)`,
    [Number(req.params.id), Number(req.params.capability_id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Job not found on this machine');
  res.status(204).end();
});

// Availability slots ----------------------------------------------------------

router.get('/equipment/:id/slots', async (req, res) => {
  const id = Number(req.params.id);
  if (!(await ownsMachine({ query }, id, req.user.user_id)).rowCount) throw new HttpError(404, 'Machine not found');

  const params = [id];
  const where = ['s.eid = $1', 's.start_time > now()'];

  if (req.query.only_available === 'true') {
    where.push(`s.status = 'available'`);
  }
  if (req.query.from) {
    const fromDate = new Date(req.query.from);
    if (Number.isNaN(fromDate.getTime())) throw new HttpError(400, 'Start filter must be a valid date');
    params.push(fromDate);
    where.push(`s.start_time >= $${params.length}`);
  }
  if (req.query.to) {
    const toDate = new Date(req.query.to);
    if (Number.isNaN(toDate.getTime())) throw new HttpError(400, 'End filter must be a valid date');
    params.push(toDate);
    where.push(`s.end_time <= $${params.length}`);
  }

  const { rows } = await query(
    `SELECT s.slot_id, s.start_time, s.end_time, s.status, bu.fname || ' ' || bu.lname AS booked_by
     FROM availability_slots s
     LEFT JOIN bookings b ON b.booking_id = s.booking_id
     LEFT JOIN users bu   ON bu.user_id = b.business_owner_id
     WHERE ${where.join(' AND ')}
     ORDER BY s.start_time`,
    params,
  );
  res.json(rows);
});

router.post('/equipment/:id/slots', async (req, res) => {
  const id = Number(req.params.id);
  const b = validateSlots(req.body);
  const machine = await ownsMachine({ query }, id, req.user.user_id);
  if (!machine.rows[0]) throw new HttpError(404, 'Machine not found');

  const ws = machine.rows[0];
  const slotMins = ws.minimum_time_slot;
  const startMins = toMinutes(b.start_time);
  const endMins = toMinutes(b.end_time);
  const openMins = toMinutes(ws.open_time);
  const closeMins = toMinutes(ws.close_time);

  if (startMins < openMins || endMins > closeMins) {
    throw new HttpError(
      400,
      `Slots must fall within ${ws.wname}'s working hours (${hhmm(ws.open_time)}–${hhmm(ws.close_time)}).`,
    );
  }
  if (endMins - startMins < slotMins) {
    throw new HttpError(400, `Selected window must be at least ${slotMins} minutes (machine minimum).`);
  }

  const allowedDays = new Set(parseWorkingDays(ws.working_days));
  const days = eachDate(b.from_date, b.to_date);
  const workingDates = days.filter((d) => allowedDays.has(dateWeekday(d)));
  const skippedNonWorkingDays = days.length - workingDates.length;

  if (!workingDates.length) {
    throw new HttpError(
      400,
      `None of the selected dates fall on ${ws.wname}'s working days (${ws.working_days}).`,
    );
  }

  const created = await tx(async (c) => {
    let count = 0;
    for (const day of workingDates) {
      for (let m = startMins; m + slotMins <= endMins; m += slotMins) {
        const blockStart = `${day} ${formatHhmm(m)}`;
        const blockEnd = `${day} ${formatHhmm(m + slotMins)}`;
        const ins = await c.query(
          `INSERT INTO availability_slots (eid, start_time, end_time)
           SELECT $1, CAST($2 AS TIMESTAMP) AT TIME ZONE $4, CAST($3 AS TIMESTAMP) AT TIME ZONE $4
           WHERE (CAST($2 AS TIMESTAMP) AT TIME ZONE $4) > now()
             AND NOT EXISTS (
               SELECT 1 FROM availability_slots x
               WHERE x.eid = $1
                 AND x.start_time < (CAST($3 AS TIMESTAMP) AT TIME ZONE $4)
                 AND x.end_time > (CAST($2 AS TIMESTAMP) AT TIME ZONE $4)
             )`,
          [id, blockStart, blockEnd, TIMEZONE],
        );
        count += ins.rowCount;
      }
    }
    return count;
  });

  res.status(201).json({ created, skipped_non_working_days: skippedNonWorkingDays });
});

router.put('/slots/:id', async (req, res) => {
  const slotId = Number(req.params.id);
  const b = validateSlotEdit(req.body);
  await tx(async (c) => {
    const { rows } = await c.query(
      `SELECT s.slot_id, s.eid, s.status, e.minimum_time_slot,
              w.wname, w.open_time, w.close_time, w.working_days
       FROM availability_slots s
       JOIN equipment e ON e.eid = s.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE s.slot_id = $1 AND w.owner_id = $2`,
      [slotId, req.user.user_id],
    );
    const slot = rows[0];
    if (!slot) throw new HttpError(404, 'Time slot not found');
    if (slot.status !== 'available') throw new HttpError(409, 'Booked time slots cannot be edited.');
    const mins = (b.end_time - b.start_time) / 60000;
    if (mins < slot.minimum_time_slot) {
      throw new HttpError(400, `Duration must be at least ${slot.minimum_time_slot} minutes (machine minimum).`);
    }
    if (!fitsWorkshopSchedule(b.start_time, b.end_time, slot)) {
      throw new HttpError(
        400,
        `Slot must fall on a single working day within ${slot.wname}'s schedule (${hhmm(slot.open_time)}–${hhmm(slot.close_time)}, ${slot.working_days}).`,
      );
    }
    const overlap = await c.query(
      `SELECT 1 FROM availability_slots
       WHERE eid = $1 AND slot_id <> $2 AND start_time < $4 AND end_time > $3
       LIMIT 1`,
      [slot.eid, slotId, b.start_time, b.end_time],
    );
    if (overlap.rowCount) {
      throw new HttpError(409, 'This time range overlaps with another slot on the same machine.');
    }
    await c.query(
      'UPDATE availability_slots SET start_time = $1, end_time = $2 WHERE slot_id = $3',
      [b.start_time, b.end_time, slotId],
    );
  });
  res.status(204).end();
});

router.delete('/slots/:id', async (req, res) => {
  const { rowCount } = await query(
    `DELETE FROM availability_slots
     WHERE slot_id = $1 AND status = 'available'
       AND eid IN (SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id WHERE w.owner_id = $2)`,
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
            (SELECT r.rating FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'business_owner') AS my_rating,
            (SELECT r.comment FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'business_owner') AS my_comment,
            c.complaint_id IS NOT NULL AS complained,
            er.review_id AS equipment_review_id, er.rating AS equipment_rating, er.comment AS equipment_comment,
            er.viewed_at AS equipment_review_viewed_at,
            c.type AS complaint_type, c.status AS complaint_status, c.description AS complaint_description,
            c.action_taken AS complaint_action_taken, c.resolution_note AS complaint_resolution_note
     FROM v_bookings b
     JOIN equipment e ON e.eid = b.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $1
     JOIN users bu    ON bu.user_id = b.business_owner_id
     JOIN v_business_owner_trust tr ON tr.business_owner_id = b.business_owner_id
     LEFT JOIN reviews er    ON er.booking_id = b.booking_id AND er.kind = 'equipment'
     LEFT JOIN complaints c  ON c.booking_id = b.booking_id
     ORDER BY b.created_at DESC, b.booking_id DESC`,
    [req.user.user_id],
  );
  res.json(rows);
});

// Every machine of mine with its full booking history, newest first.
router.get('/rental-history', async (req, res) => {
  const [machines, bookings] = await Promise.all([
    query(
      `SELECT e.eid, e.model, e.status, t.type_name, w.workshop_id, w.wname,
              COALESCE(e.image_url, t.default_image_url) AS image_url, er.avg_rating
       FROM equipment e
       JOIN workshops w       ON w.workshop_id = e.workshop_id AND w.owner_id = $1
       JOIN equipment_types t ON t.type_id = e.type_id
       LEFT JOIN v_equipment_rating er ON er.eid = e.eid
       ORDER BY w.wname, e.model, e.eid`,
      [req.user.user_id],
    ),
    query(
      `SELECT b.eid, b.booking_id, bu.fname || ' ' || bu.lname AS business_owner_name,
              bu.phone_number AS business_owner_phone, tr.trust_score,
              b.start_time, b.end_time, b.duration, b.total_price, b.status, p.status AS payment_status,
              EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'equipment') AS rated_by_owner,
              EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.booking_id AND r.kind = 'business_owner') AS reviewed,
              c.complaint_id IS NOT NULL AS complained, c.status AS complaint_status
       FROM v_bookings b
       JOIN equipment e ON e.eid = b.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $1
       JOIN users bu    ON bu.user_id = b.business_owner_id
       JOIN v_business_owner_trust tr ON tr.business_owner_id = b.business_owner_id
       LEFT JOIN payments p   ON p.booking_id = b.booking_id
       LEFT JOIN complaints c ON c.booking_id = b.booking_id
       ORDER BY b.start_time DESC, b.booking_id DESC`,
      [req.user.user_id],
    ),
  ]);
  const byEid = new Map();
  for (const b of bookings.rows) {
    if (!byEid.has(b.eid)) byEid.set(b.eid, []);
    byEid.get(b.eid).push(b);
  }
  res.json(machines.rows.map((m) => ({ ...m, bookings: byEid.get(m.eid) ?? [] })));
});

router.post('/bookings/:id/respond', async (req, res) => {
  const { decision } = validateBookingDecision(req.body);
  // let decision_bool=false;
  // if (decision==='accepted' )
  // {
  //   decision_bool= true;
  // }
  // else
  // {
  //   decision_bool= false;
  // }

  await query('CALL sp_respond_booking($1, $2, $3)', [req.user.user_id, Number(req.params.id), decision === 'accepted']);
  res.status(204).end();
});

router.post('/bookings/:id/complete', async (req, res) => {
  const id = Number(req.params.id);
  await tx(async (c) => {
    const { rowCount } = await c.query(
      `UPDATE bookings SET status = 'completed'
       WHERE booking_id = $1 AND status = 'accepted'
         AND eid IN (SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id WHERE w.owner_id = $2)`,
      [id, req.user.user_id],
    );
    if (!rowCount) {
      const check = await c.query(
        `SELECT b.status FROM bookings b
         JOIN equipment e ON e.eid = b.eid
         JOIN workshops w ON w.workshop_id = e.workshop_id
         WHERE b.booking_id = $1 AND w.owner_id = $2`,
        [id, req.user.user_id],
      );
      if (!check.rows[0]) throw new HttpError(404, 'Booking not found');
      throw new HttpError(400, 'Only accepted bookings can be completed');
    }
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
  const b = validateRating(req.body);
  await completedBooking(id, req.user.user_id);
  const row = await tx(async (c) => {
    const dup = await c.query(`SELECT review_id FROM reviews WHERE booking_id = $1 AND kind = 'business_owner'`, [id]);
    if (dup.rowCount) throw new HttpError(409, 'You already rated this business owner for this booking');
    const ins = await c.query(
      `INSERT INTO reviews (kind, reviewer_id, booking_id, rating, comment)
       VALUES ('business_owner', $1, $2, $3, $4) RETURNING review_id`,
      [req.user.user_id, id, b.rating, b.comment || null],
    );
    return ins.rows[0];
  });
  res.status(201).json(row);
});

router.post('/bookings/:id/complaint', async (req, res) => {
  const id = Number(req.params.id);
  const b = validateComplaint(req.body);
  await completedBooking(id, req.user.user_id);
  const row = await tx(async (c) => {
    const dup = await c.query('SELECT complaint_id FROM complaints WHERE booking_id = $1', [id]);
    if (dup.rowCount) throw new HttpError(409, 'A complaint was already filed for this booking');
    const ins = await c.query(
      'INSERT INTO complaints (booking_id, type, description) VALUES ($1, $2, $3) RETURNING complaint_id',
      [id, b.type, b.description],
    );
    return ins.rows[0];
  });
  res.status(201).json(row);
});

// Requests and offers ---------------------------------------------------------

router.get('/requests', async (req, res) => {
  const uid = req.user.user_id;
  const reqRes = await query(
    `SELECT r.request_id, r.request_purpose, r.type_id, t.type_name, r.capability_id,
            c.operation || ' · ' || c.material AS capability,
            r.equipment_name, r.description, r.quantity, r.unit, r.max_budget_per_hour, r.desired_start, r.desired_end,
            bu.fname || ' ' || bu.lname AS business_owner_name, tr.trust_score
     FROM requests r
     JOIN users bu ON bu.user_id = r.business_owner_id AND bu.account_status = 'active'
     LEFT JOIN equipment_types t ON t.type_id = r.type_id
     LEFT JOIN capabilities c    ON c.capability_id = r.capability_id
     JOIN v_business_owner_trust tr ON tr.business_owner_id = r.business_owner_id
     WHERE r.status = 'open'
       AND EXISTS (
         SELECT 1 FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
         WHERE w.owner_id = $1 AND e.status = 'listed' AND e.operational_status = 'operational' AND ${fits}
       )
     ORDER BY r.created_at DESC, r.request_id DESC`,
    [uid],
  );
  if (!reqRes.rows.length) return res.json([]);

  const [machinesRes, capsRes, offersRes] = await Promise.all([
    query(
      `SELECT e.eid, e.model, e.type_id, e.renting_price_per_hour
       FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE w.owner_id = $1 AND e.status = 'listed' AND e.operational_status = 'operational'
       ORDER BY e.model, e.eid`,
      [uid],
    ),
    query(
      `SELECT ec.eid, ec.capability_id
       FROM equipment_capabilities ec
       JOIN equipment e ON e.eid = ec.eid
       JOIN workshops w ON w.workshop_id = e.workshop_id
       WHERE w.owner_id = $1 AND e.status = 'listed' AND e.operational_status = 'operational'`,
      [uid],
    ),
    query(
      `SELECT o.request_id, o.status
       FROM offers o
       JOIN equipment oe ON oe.eid = o.eid
       JOIN workshops ow ON ow.workshop_id = oe.workshop_id
       WHERE ow.owner_id = $1 AND o.status <> 'withdrawn'
       ORDER BY o.created_at DESC, o.offer_id DESC`,
      [uid],
    ),
  ]);

  const capsByEid = new Map();
  for (const row of capsRes.rows) {
    let set = capsByEid.get(row.eid);
    if (!set) {
      set = new Set();
      capsByEid.set(row.eid, set);
    }
    set.add(row.capability_id);
  }

  const offerStatusByReq = new Map();
  for (const o of offersRes.rows) {
    if (!offerStatusByReq.has(o.request_id)) offerStatusByReq.set(o.request_id, o.status);
  }

  const out = reqRes.rows.map(({ type_id, capability_id, ...r }) => ({
    ...r,
    my_offer_status: offerStatusByReq.get(r.request_id) || null,
    equipment: machinesRes.rows
      .filter((m) => (r.request_purpose === 'equipment' ? m.type_id === type_id : capsByEid.get(m.eid)?.has(capability_id)))
      .map(({ eid, model, renting_price_per_hour }) => ({ eid, model, renting_price_per_hour })),
  }));
  res.json(out);
});

// An offer window must be exactly covered by contiguous available slots of the machine.
async function checkOfferSlots(eid, start, end) {
  const { rows: s } = await query(
    `SELECT start_time, end_time, status FROM availability_slots
     WHERE eid = $1 AND start_time >= $2 AND end_time <= $3 ORDER BY start_time`,
    [eid, start, end],
  );
  let ok = s.length > 0 && s.every((x) => x.status === 'available')
    && s[0].start_time.getTime() === start.getTime() && s[s.length - 1].end_time.getTime() === end.getTime();
  for (let i = 1; ok && i < s.length; i++) if (s[i].start_time.getTime() !== s[i - 1].end_time.getTime()) ok = false;
  if (!ok) throw new HttpError(400, 'That time must match free slots you have published for this machine');
}

router.post('/offers', async (req, res) => {
  const b = validateOffer(req.body);
  if (b.proposed_start <= new Date()) throw new HttpError(400, 'Proposed start time must be in the future');
  const { rows } = await query(
    `SELECT r.status AS request_status, r.desired_start, r.desired_end, r.max_budget_per_hour,
            bu.account_status AS buyer_status,
            EXISTS (SELECT 1 FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id
                    WHERE e.eid = $2 AND w.owner_id = $3 AND e.status = 'listed'
                      AND e.operational_status = 'operational' AND ${fits}) AS machine_ok,
            EXISTS (SELECT 1 FROM offers o JOIN equipment oe ON oe.eid = o.eid
                      JOIN workshops ow ON ow.workshop_id = oe.workshop_id
                    WHERE o.request_id = r.request_id AND ow.owner_id = $3 AND o.status IN ('pending', 'accepted')) AS has_offer
     FROM requests r
     JOIN users bu ON bu.user_id = r.business_owner_id
     WHERE r.request_id = $1`,
    [b.request_id, b.eid, req.user.user_id],
  );
  const r = rows[0];
  if (!r) throw new HttpError(404, 'Request not found');
  if (r.request_status !== 'open' || r.buyer_status !== 'active') throw new HttpError(400, 'This request is no longer open');
  if (!r.machine_ok) throw new HttpError(400, 'Choose one of your working machines that matches this request');
  if (r.has_offer) throw new HttpError(409, 'You already made an offer on this request');
  if (b.proposed_start < r.desired_start || b.proposed_end > r.desired_end) {
    throw new HttpError(400, 'Offer times must fall within the business owner’s requested time window.');
  }
  if (r.max_budget_per_hour != null && b.proposed_price_per_hour > Number(r.max_budget_per_hour)) {
    throw new HttpError(400, `Proposed hourly price cannot exceed the request budget cap (EGP ${Number(r.max_budget_per_hour).toFixed(2)}/hr).`);
  }

  await checkOfferSlots(b.eid, b.proposed_start, b.proposed_end);

  const ins = await query(
    `INSERT INTO offers (request_id, eid, proposed_start, proposed_end, proposed_price_per_hour, message)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING offer_id`,
    [b.request_id, b.eid, b.proposed_start, b.proposed_end, b.proposed_price_per_hour, b.message || null],
  );
  res.status(201).json(ins.rows[0]);
});

router.get('/offers', async (req, res) => {
  const { rows } = await query(
    `SELECT o.offer_id, o.eid, r.request_purpose, r.quantity, r.unit, c.operation, c.material,
            r.desired_start, r.desired_end, r.max_budget_per_hour,
            t.type_name, r.equipment_name,
            bu.fname || ' ' || bu.lname AS business_owner_name, e.model,
            o.proposed_start, o.proposed_end, o.proposed_price_per_hour, o.message, o.status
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
  const out = rows.map((r) => ({
    offer_id: r.offer_id,
    eid: r.eid,
    request_title: r.request_purpose === 'production'
      ? `${r.quantity}${r.unit ? ' ' + r.unit : ''} · ${r.operation} · ${r.material}`
      : `${r.type_name}${r.equipment_name ? ' · ' + r.equipment_name : ''}`,
    desired_start: r.desired_start,
    desired_end: r.desired_end,
    max_budget_per_hour: r.max_budget_per_hour,
    business_owner_name: r.business_owner_name,
    model: r.model,
    proposed_start: r.proposed_start,
    proposed_end: r.proposed_end,
    proposed_price_per_hour: r.proposed_price_per_hour,
    message: r.message,
    status: r.status,
  }));
  res.json(out);
});

router.put('/offers/:id', async (req, res) => {
  const b = validateOfferEdit(req.body);
  if (b.proposed_start <= new Date()) throw new HttpError(400, 'Proposed start time must be in the future');
  const { rows } = await query(
    `SELECT o.eid, o.status AS offer_status, r.status AS request_status,
            r.desired_start, r.desired_end, r.max_budget_per_hour,
            e.status AS machine_status, e.operational_status AS machine_op_status
     FROM offers o
     JOIN requests r  ON r.request_id = o.request_id
     JOIN equipment e ON e.eid = o.eid
     JOIN workshops w ON w.workshop_id = e.workshop_id AND w.owner_id = $2
     WHERE o.offer_id = $1`,
    [Number(req.params.id), req.user.user_id],
  );
  if (!rows[0]) throw new HttpError(404, 'Offer not found');
  if (rows[0].offer_status !== 'pending' || rows[0].request_status !== 'open') {
    throw new HttpError(409, 'Only pending offers on open requests can be edited.');
  }
  if (rows[0].machine_status !== 'listed' || rows[0].machine_op_status !== 'operational') {
    throw new HttpError(400, 'This machine is no longer listed or operational, so the offer cannot be edited.');
  }
  if (b.proposed_start < rows[0].desired_start || b.proposed_end > rows[0].desired_end) {
    throw new HttpError(400, 'Offer times must fall within the business owner’s requested time window.');
  }
  if (rows[0].max_budget_per_hour != null && b.proposed_price_per_hour > Number(rows[0].max_budget_per_hour)) {
    throw new HttpError(400, `Proposed hourly price cannot exceed the request budget cap (EGP ${Number(rows[0].max_budget_per_hour).toFixed(2)}/hr).`);
  }
  await checkOfferSlots(rows[0].eid, b.proposed_start, b.proposed_end);
  await query(
    `UPDATE offers SET proposed_start = $2, proposed_end = $3, proposed_price_per_hour = $4, message = $5
     WHERE offer_id = $1 AND status = 'pending'`,
    [Number(req.params.id), b.proposed_start, b.proposed_end, b.proposed_price_per_hour, b.message || null],
  );
  res.status(204).end();
});

router.post('/offers/:id/withdraw', async (req, res) => {
  const { rowCount } = await query(
    `UPDATE offers SET status = 'withdrawn'
     WHERE offer_id = $1 AND status = 'pending'
       AND eid IN (SELECT e.eid FROM equipment e JOIN workshops w ON w.workshop_id = e.workshop_id WHERE w.owner_id = $2)`,
    [Number(req.params.id), req.user.user_id],
  );
  if (!rowCount) throw new HttpError(404, 'Pending offer not found');
  res.status(204).end();
});

ownReviewRoutes(router, '/bookings/:id/review', 'business_owner', 'booking_id');
