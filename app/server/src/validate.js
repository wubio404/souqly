import { HttpError } from './middleware/error.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fail = (msg) => { throw new HttpError(400, msg); };
const obj = (v) => (isObj(v) ? v : fail('Expected a JSON object'));
const qObj = (v) => (isObj(v) ? v : {});

const reqText = (b, k) => (typeof b[k] === 'string' && b[k].trim() ? b[k].trim() : fail(`${k} is required`));
const optText = (b, k) => (b[k] === undefined ? undefined : typeof b[k] === 'string' ? b[k].trim() : fail(`${k} must be a string`));
const optImg = (b, out) => {
  if (b.image_url === undefined) return;
  out.image_url = b.image_url === null ? null : (optText(b, 'image_url') || null);
};
const reqNum = (b, k, coerce = false) => {
  const n = coerce ? Number(b[k]) : b[k];
  if (typeof n !== 'number' || !Number.isFinite(n)) fail(`${k} must be a number`);
  return n;
};
const reqInt = (b, k, coerce = false) => {
  const n = reqNum(b, k, coerce);
  if (!Number.isInteger(n)) fail(`${k} must be an integer`);
  return n;
};
const reqDate = (b, k) => {
  if (!b[k]) fail(`${k} is required`);
  const d = new Date(b[k]);
  if (Number.isNaN(d.getTime())) fail(`${k} is not a valid date`);
  return d;
};
const reqEnum = (b, k, allowed) => (allowed.includes(b[k]) ? b[k] : fail(`${k} must be ${allowed.join(', ')}`));

function readPassword(b, k = 'password') {
  if (typeof b[k] !== 'string' || b[k].length < 8) fail(`${k} must be at least 8 characters`);
  return b[k];
}

function readAccount(b) {
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (!EMAIL_RE.test(email)) fail('Invalid email');
  const out = { email, password: readPassword(b), fname: reqText(b, 'fname'), lname: reqText(b, 'lname') };
  const phone = optText(b, 'phone_number');
  if (phone !== undefined) out.phone_number = phone;
  return out;
}

const readAddress = (b) => ({ street: reqText(b, 'street'), city: reqText(b, 'city'), governorate: reqText(b, 'governorate') });

// Auth & users ----------------------------------------------------------------

export const validateAccount = (raw) => readAccount(obj(raw));

export function validateUserProfile(raw) {
  const b = obj(raw);
  const out = { fname: reqText(b, 'fname'), lname: reqText(b, 'lname') };
  const phone = optText(b, 'phone_number');
  if (phone !== undefined) out.phone_number = phone;
  return out;
}

export function validateSignup(raw) {
  const b = obj(raw);
  const out = readAccount(b);
  out.user_type = reqEnum(b, 'user_type', ['buyer', 'business_owner', 'workshop_owner']);
  if (out.user_type === 'buyer') {
    Object.assign(out, readAddress(b));
  } else if (out.user_type === 'business_owner') {
    const s = obj(b.storefront);
    out.storefront = { brand_name: reqText(s, 'brand_name') };
    if (s.description !== undefined) out.storefront.description = String(s.description);
    optImg(s, out.storefront);
  } else {
    const w = obj(b.workshop);
    out.workshop = { wname: reqText(w, 'wname'), ...readAddress(w) };
    if (w.open_time) out.workshop.open_time = w.open_time;
    if (w.close_time) out.workshop.close_time = w.close_time;
    if (w.working_days !== undefined) out.workshop.working_days = optText(w, 'working_days');
    optImg(w, out.workshop);
  }
  return out;
}

export function validateLogin(raw) {
  const b = obj(raw);
  return { email: reqText(b, 'email').toLowerCase(), password: typeof b.password === 'string' && b.password ? b.password : fail('password is required') };
}

export function validateChangePassword(raw) {
  const b = obj(raw);
  const current_password = typeof b.current_password === 'string' && b.current_password ? b.current_password : fail('current_password is required');
  return { current_password, new_password: readPassword(b, 'new_password') };
}

export function validateUserStatus(raw) {
  const b = obj(raw);
  const account_status = reqText(b, 'account_status');
  let suspended_until = null;
  if (account_status === 'suspended') {
    suspended_until = reqDate(b, 'suspended_until');
    if (suspended_until <= new Date()) fail('suspended_until must be in the future');
  }
  return { account_status, suspended_until };
}

export function validateUsersQuery(raw) {
  const q = qObj(raw);
  const out = { q: typeof q.q === 'string' ? q.q : '' };
  if (typeof q.user_type === 'string' && q.user_type) out.user_type = q.user_type;
  return out;
}

// Catalog & search ------------------------------------------------------------

export function validateSearchQuery(raw) {
  const q = qObj(raw);
  return { q: typeof q.q === 'string' ? q.q.trim() : '' };
}

export function validateCatalogBrandsQuery(raw) {
  const q = qObj(raw);
  const out = {};
  if (typeof q.q === 'string' && q.q.trim()) out.q = q.q.trim();
  if (typeof q.type === 'string' && q.type.trim()) out.type = q.type.trim();
  return out;
}

export function validateCatalogEquipmentQuery(raw) {
  const q = qObj(raw);
  const out = {};
  if (q.type_id !== undefined && q.type_id !== '') out.type_id = reqInt(q, 'type_id', true);
  if (q.capability_id !== undefined && q.capability_id !== '') out.capability_id = reqInt(q, 'capability_id', true);
  if (typeof q.city === 'string' && q.city.trim()) out.city = q.city.trim();
  if (q.max_price !== undefined && q.max_price !== '') out.max_price = reqNum(q, 'max_price', true);
  return out;
}

// Workshops, equipment & slots ------------------------------------------------

export function validateWorkshop(raw) {
  const b = obj(raw);
  const out = { wname: reqText(b, 'wname'), ...readAddress(b) };
  if (b.open_time) out.open_time = b.open_time;
  if (b.close_time) out.close_time = b.close_time;
  if (b.working_days !== undefined) out.working_days = reqText(b, 'working_days');
  optImg(b, out);
  return out;
}

export function validateEquipment(raw) {
  const b = obj(raw);
  const out = {
    workshop_id: reqInt(b, 'workshop_id'),
    type_id: reqInt(b, 'type_id'),
    model: reqText(b, 'model'),
    condition: b.condition ?? 'good',
    renting_price_per_hour: reqNum(b, 'renting_price_per_hour'),
    minimum_time_slot: reqInt(b, 'minimum_time_slot'),
    operational_status: b.operational_status ?? 'operational',
  };
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out);
  return out;
}

export const validateCapabilityRate = (raw) => ({ units_per_hour: reqNum(obj(raw), 'units_per_hour') });

export function validateSlots(raw) {
  const b = obj(raw);
  const from_date = typeof b.from_date === 'string' && ISO_DATE_RE.test(b.from_date) ? b.from_date : fail('from_date must be YYYY-MM-DD');
  const to_date = typeof b.to_date === 'string' && ISO_DATE_RE.test(b.to_date) ? b.to_date : fail('to_date must be YYYY-MM-DD');
  const start_time = typeof b.start_time === 'string' && TIME_RE.test(b.start_time) ? b.start_time : fail('start_time must be HH:MM');
  const end_time = typeof b.end_time === 'string' && TIME_RE.test(b.end_time) ? b.end_time : fail('end_time must be HH:MM');
  if (end_time <= start_time) fail('End must be after start');
  if (to_date < from_date) fail('To date must not be before from date');
  if ((Date.parse(to_date) - Date.parse(from_date)) / 864e5 >= 90) fail('Publish at most 90 days at a time');
  return { from_date, to_date, start_time, end_time };
}

export const validateBookingDecision = (raw) => ({ decision: reqEnum(obj(raw), 'decision', ['accepted', 'rejected']) });

export function validateRating(raw) {
  const b = obj(raw);
  const out = { rating: reqInt(b, 'rating') };
  const comment = optText(b, 'comment');
  if (comment !== undefined) out.comment = comment;
  return out;
}

export function validateComplaint(raw) {
  const b = obj(raw);
  return { type: reqText(b, 'type'), description: reqText(b, 'description') };
}

export function validateOffer(raw) {
  const b = obj(raw);
  const out = {
    request_id: reqInt(b, 'request_id'),
    eid: reqInt(b, 'eid'),
    proposed_start: reqDate(b, 'proposed_start'),
    proposed_end: reqDate(b, 'proposed_end'),
    proposed_price_per_hour: reqNum(b, 'proposed_price_per_hour'),
  };
  const message = optText(b, 'message');
  if (message !== undefined) out.message = message;
  return out;
}

export function validateOfferEdit(raw) {
  const b = obj(raw);
  const out = {
    proposed_start: reqDate(b, 'proposed_start'),
    proposed_end: reqDate(b, 'proposed_end'),
    proposed_price_per_hour: reqNum(b, 'proposed_price_per_hour'),
  };
  if (out.proposed_end <= out.proposed_start) fail('End must be after start');
  if (out.proposed_price_per_hour <= 0) fail('Price must be more than 0');
  const message = optText(b, 'message');
  if (message !== undefined) out.message = message;
  return out;
}

// Buyer & business owner ------------------------------------------------------

export function validateBuyerProfile(raw) {
  const b = obj(raw);
  const out = readAddress(b);
  const phone = optText(b, 'phone_number');
  if (phone !== undefined) out.phone_number = phone;
  return out;
}

export function validateBuyerOrder(raw) {
  const b = obj(raw);
  if (!Array.isArray(b.items) || !b.items.length) fail('Your cart is empty');
  const items = b.items.map((i) => ({ pid: reqInt(obj(i), 'pid'), qty: reqInt(i, 'qty') }));
  return { items, method: reqText(b, 'method') };
}

export function validateStorefront(raw) {
  const b = obj(raw);
  const out = { brand_name: reqText(b, 'brand_name') };
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out);
  return out;
}

export function validateProduct(raw) {
  const b = obj(raw);
  const out = {
    store_id: reqInt(b, 'store_id'),
    pname: reqText(b, 'pname'),
    price: reqNum(b, 'price'),
    stock_qty: reqInt(b, 'stock_qty'),
  };
  if (b.pid !== undefined) out.pid = reqInt(b, 'pid');
  const type = optText(b, 'type');
  if (type !== undefined) out.type = type;
  if (b.weight !== undefined) out.weight = reqNum(b, 'weight');
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out);
  return out;
}

export function validateProductListed(raw) {
  const b = obj(raw);
  if (typeof b.is_listed !== 'boolean') fail('is_listed must be a boolean');
  return { is_listed: b.is_listed };
}

export function validateBoOrdersQuery(raw) {
  const q = qObj(raw);
  return typeof q.status === 'string' && q.status ? { status: q.status } : {};
}

export const validateBoOrderStatus = (raw) => ({ status: reqEnum(obj(raw), 'status', ['shipped', 'delivered']) });

export function validateBoBooking(raw) {
  const b = obj(raw);
  return {
    eid: reqInt(b, 'eid'),
    start_time: reqDate(b, 'start_time'),
    end_time: reqDate(b, 'end_time'),
    method: reqText(b, 'method'),
  };
}

export function validateRecommendationsQuery(raw) {
  const q = qObj(raw);
  const out = {
    capability_id: reqInt(q, 'capability_id', true),
    quantity: reqInt(q, 'quantity', true),
    desired_start: reqDate(q, 'desired_start'),
    desired_end: reqDate(q, 'desired_end'),
  };
  if (q.max_budget_per_hour !== undefined && q.max_budget_per_hour !== '') {
    out.max_budget_per_hour = reqNum(q, 'max_budget_per_hour', true);
  }
  return out;
}

export function validateBoRequest(raw) {
  const b = obj(raw);
  const out = {
    request_purpose: reqText(b, 'request_purpose'),
    desired_start: reqDate(b, 'desired_start'),
    desired_end: reqDate(b, 'desired_end'),
  };
  if (out.desired_start <= new Date()) fail('The start must be in the future');
  if (out.desired_end <= out.desired_start) fail('End must be after start');
  for (const k of ['equipment_name', 'description', 'unit']) {
    const v = optText(b, k);
    if (v !== undefined) out[k] = v;
  }
  if (b.max_budget_per_hour !== undefined) out.max_budget_per_hour = reqNum(b, 'max_budget_per_hour');
  if (b.type_id !== undefined) out.type_id = reqInt(b, 'type_id');
  if (b.capability_id !== undefined) out.capability_id = reqInt(b, 'capability_id');
  if (b.quantity !== undefined) out.quantity = reqInt(b, 'quantity', true);
  return out;
}

export const validatePaymentMethod = (raw) => ({ method: reqText(obj(raw), 'method') });

// Admin moderation ------------------------------------------------------------

export function validateComplaintsQuery(raw) {
  const q = qObj(raw);
  return { status: typeof q.status === 'string' ? q.status : '' };
}

export function validateComplaintDecision(raw) {
  const b = obj(raw);
  const out = {
    status: reqEnum(b, 'status', ['resolved', 'dismissed']),
    action_taken: optText(b, 'action_taken') || null,
    resolution_note: optText(b, 'resolution_note') || null,
    suspend_until: null,
  };
  if (b.suspend_until !== undefined && b.suspend_until !== null) {
    if (out.status !== 'resolved') fail('Only an upheld complaint can suspend the business owner');
    const date = reqDate(b, 'suspend_until');
    if (date <= new Date()) fail('suspend_until must be in the future');
    out.suspend_until = date;
  }
  return out;
}

export function validateEquipmentType(raw) {
  const b = obj(raw);
  const type_name = reqText(b, 'type_name');
  if (type_name.length > 60) fail('Machine type must be at most 60 characters');
  return { type_name, default_image_url: b.default_image_url == null ? null : optText(b, 'default_image_url') || null };
}

export function validateCapability(raw) {
  const b = obj(raw);
  const out = { operation: reqText(b, 'operation'), material: reqText(b, 'material') };
  if (out.operation.length > 60 || out.material.length > 60) fail('Job and material must be at most 60 characters');
  return out;
}

export const validateEquipmentListing = (raw) => ({ status: reqText(obj(raw), 'status') });
