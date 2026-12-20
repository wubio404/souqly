import { HttpError } from './middleware/error.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const LABELS = {
  email: 'Email',
  password: 'Password',
  current_password: 'Current password',
  new_password: 'New password',
  fname: 'First name',
  lname: 'Last name',
  phone_number: 'Phone number',
  user_type: 'Account type',
  account_status: 'Account status',
  suspended_until: 'Suspension end date',
  street: 'Street address',
  city: 'City',
  governorate: 'Governorate',
  brand_name: 'Brand name',
  description: 'Description',
  image_url: 'Image URL',
  default_image_url: 'Default image URL',
  wname: 'Workshop name',
  open_time: 'Opening time',
  close_time: 'Closing time',
  working_days: 'Working days',
  workshop_id: 'Workshop',
  type_id: 'Machine type',
  type_name: 'Machine type',
  model: 'Machine model',
  condition: 'Condition',
  renting_price_per_hour: 'Hourly rate',
  minimum_time_slot: 'Minimum booking slot',
  operational_status: 'Operational status',
  units_per_hour: 'Units per hour',
  from_date: 'Start date',
  to_date: 'End date',
  start_time: 'Start time',
  end_time: 'End time',
  decision: 'Decision',
  rating: 'Rating',
  comment: 'Comment',
  type: 'Category',
  request_id: 'Request',
  eid: 'Machine',
  proposed_start: 'Proposed start time',
  proposed_end: 'Proposed end time',
  proposed_price_per_hour: 'Proposed hourly price',
  message: 'Message',
  store_id: 'Storefront',
  pid: 'Product',
  pname: 'Product name',
  price: 'Price',
  stock_qty: 'Stock quantity',
  weight: 'Weight',
  is_listed: 'Listing status',
  method: 'Payment method',
  status: 'Status',
  request_purpose: 'Request purpose',
  equipment_name: 'Machine name',
  capability_id: 'Job',
  quantity: 'Quantity',
  unit: 'Unit',
  max_budget_per_hour: 'Max budget per hour',
  desired_start: 'Start time',
  desired_end: 'End time',
  action_taken: 'Action taken',
  resolution_note: 'Resolution note',
  suspend_until: 'Suspension end date',
  operation: 'Job operation',
  material: 'Material',
  qty: 'Quantity',
  max_price: 'Max price',
};

const labelOf = (k, customLabel) => {
  if (customLabel) return customLabel;
  if (LABELS[k]) return LABELS[k];
  const spaced = k.replaceAll('_', ' ');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const formatChoices = (allowed) => {
  if (allowed.length <= 1) return allowed.join('');
  if (allowed.length === 2) return `${allowed[0]} or ${allowed[1]}`;
  return `${allowed.slice(0, -1).join(', ')}, or ${allowed[allowed.length - 1]}`;
};

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const fail = (msg) => { throw new HttpError(400, msg); };
const obj = (v, msg = 'Invalid request data') => (isObj(v) ? v : fail(msg));
const qObj = (v) => (isObj(v) ? v : {});

const reqText = (b, k, max, customLabel) => {
  const lbl = labelOf(k, customLabel);
  if (typeof b[k] !== 'string' || !b[k].trim()) fail(`${lbl} is required`);
  const trimmed = b[k].trim();
  if (max !== undefined && trimmed.length > max) fail(`${lbl} must be at most ${max} characters`);
  return trimmed;
};

const optText = (b, k, max, customLabel) => {
  if (b[k] === undefined || b[k] === null) return undefined;
  const lbl = labelOf(k, customLabel);
  if (typeof b[k] !== 'string') fail(`${lbl} must be text`);
  const trimmed = b[k].trim();
  if (max !== undefined && trimmed.length > max) fail(`${lbl} must be at most ${max} characters`);
  return trimmed;
};

const optImg = (b, out, customLabel = 'Image URL') => {
  if (b.image_url === undefined) return;
  if (b.image_url === null) {
    out.image_url = null;
    return;
  }
  const v = optText(b, 'image_url', 500, customLabel);
  out.image_url = v || null;
};

const reqNum = (b, k, coerce = false, customLabel) => {
  const lbl = labelOf(k, customLabel);
  const raw = b[k];
  if (raw === undefined || raw === null || (coerce && String(raw).trim() === '')) fail(`${lbl} is required`);
  const n = coerce ? Number(raw) : raw;
  if (typeof n !== 'number' || !Number.isFinite(n)) fail(`${lbl} must be a valid number`);
  return n;
};

const reqInt = (b, k, coerce = false, customLabel) => {
  const lbl = labelOf(k, customLabel);
  const n = reqNum(b, k, coerce, customLabel);
  if (!Number.isInteger(n)) fail(`${lbl} must be a whole number`);
  return n;
};

const reqDate = (b, k, customLabel) => {
  const lbl = labelOf(k, customLabel);
  if (!b[k]) fail(`${lbl} is required`);
  const d = new Date(b[k]);
  if (Number.isNaN(d.getTime())) fail(`${lbl} is not a valid date`);
  return d;
};

const reqEnum = (b, k, allowed, customLabel) => {
  const lbl = labelOf(k, customLabel);
  if (!allowed.includes(b[k])) fail(`${lbl} must be ${formatChoices(allowed)}`);
  return b[k];
};

const reqTime = (b, k, customLabel) => {
  const lbl = labelOf(k, customLabel);
  const raw = typeof b[k] === 'string' ? b[k].trim() : '';
  if (!TIME_RE.test(raw)) fail(`${lbl} must be in HH:MM format`);
  return raw.slice(0, 5);
};

function readPassword(b, k = 'password') {
  const lbl = labelOf(k);
  if (typeof b[k] !== 'string' || !b[k]) fail(`${lbl} is required`);
  if (!b[k].trim()) fail(`${lbl} cannot be only spaces`);
  if (b[k].length < 8) fail(`${lbl} must be at least 8 characters`);
  if (b[k].length > 72) fail(`${lbl} must be at most 72 characters`);
  return b[k];
}

const PHONE_RE = /^\+?[\d\s\-()]{7,20}$/;

function reqPhone(b, k = 'phone_number') {
  const trimmed = reqText(b, k, 20);
  if (!PHONE_RE.test(trimmed) || trimmed.replace(/\D/g, '').length < 7) {
    fail('Please enter a valid phone number');
  }
  return trimmed;
}

function optPhone(b, k = 'phone_number') {
  const trimmed = optText(b, k, 20);
  if (trimmed === undefined || trimmed === '') return trimmed;
  if (!PHONE_RE.test(trimmed) || trimmed.replace(/\D/g, '').length < 7) {
    fail('Please enter a valid phone number');
  }
  return trimmed;
}

function readAccount(b, requirePhone = false) {
  const rawEmail = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  if (!rawEmail) fail('Email is required');
  if (rawEmail.length > 120) fail('Email must be at most 120 characters');
  if (!EMAIL_RE.test(rawEmail)) fail('Please enter a valid email address');
  const out = {
    email: rawEmail,
    password: readPassword(b),
    fname: reqText(b, 'fname', 50),
    lname: reqText(b, 'lname', 50),
  };
  if (requirePhone) {
    out.phone_number = reqPhone(b);
  } else {
    const phone = optPhone(b);
    if (phone !== undefined) out.phone_number = phone;
  }
  return out;
}

const readAddress = (b) => ({
  street: reqText(b, 'street', 150),
  city: reqText(b, 'city', 60),
  governorate: reqText(b, 'governorate', 60),
});

// Auth & users ----------------------------------------------------------------

export const validateAccount = (raw) => readAccount(obj(raw), false);

export function validateUserProfile(raw, userType) {
  const b = obj(raw);
  const out = { fname: reqText(b, 'fname', 50), lname: reqText(b, 'lname', 50) };
  if (userType && userType !== 'admin') {
    out.phone_number = reqPhone(b);
  } else {
    const phone = optPhone(b);
    if (phone !== undefined) out.phone_number = phone;
  }
  return out;
}

export function validateSignup(raw) {
  const b = obj(raw);
  const out = readAccount(b, true);
  out.user_type = reqEnum(b, 'user_type', ['buyer', 'business_owner', 'workshop_owner']);
  if (out.user_type === 'buyer') {
    Object.assign(out, readAddress(b));
  } else if (out.user_type === 'business_owner') {
    const s = obj(b.storefront, 'Storefront details are required');
    out.storefront = { brand_name: reqText(s, 'brand_name', 80) };
    if (s.description !== undefined && s.description !== null) {
      out.storefront.description = optText(s, 'description');
    }
    optImg(s, out.storefront, 'Brand logo');
  } else {
    const w = obj(b.workshop, 'Workshop details are required');
    const ws = { wname: reqText(w, 'wname', 100), ...readAddress(w) };
    if (w.open_time) ws.open_time = reqTime(w, 'open_time');
    if (w.close_time) ws.close_time = reqTime(w, 'close_time');
    if (ws.open_time && ws.close_time && ws.close_time <= ws.open_time) {
      fail('Closing time must be after opening time');
    }
    if (w.working_days !== undefined) ws.working_days = reqText(w, 'working_days', 60);
    optImg(w, ws, 'Workshop logo');
    out.workshop = ws;
  }
  return out;
}

export function validateLogin(raw) {
  const b = obj(raw);
  const email = reqText(b, 'email', 120).toLowerCase();
  if (!EMAIL_RE.test(email)) fail('Please enter a valid email address');
  const password = typeof b.password === 'string' && b.password ? b.password : fail('Password is required');
  return { email, password };
}

export function validateChangePassword(raw) {
  const b = obj(raw);
  const current_password = typeof b.current_password === 'string' && b.current_password
    ? b.current_password
    : fail('Current password is required');
  return { current_password, new_password: readPassword(b, 'new_password') };
}

export function validateUserStatus(raw) {
  const b = obj(raw);
  const account_status = reqEnum(b, 'account_status', ['active', 'suspended', 'banned']);
  let suspended_until = null;
  if (account_status === 'suspended') {
    suspended_until = reqDate(b, 'suspended_until');
    if (suspended_until <= new Date()) fail('Suspension end date must be in the future');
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
  if (q.operation !== undefined && q.operation !== '') {
    const operation = optText(q, 'operation', 60, 'Operation');
    if (operation) out.operation = operation;
  }
  if (typeof q.city === 'string' && q.city.trim()) out.city = q.city.trim();
  if (q.max_price !== undefined && q.max_price !== '') {
    out.max_price = reqNum(q, 'max_price', true);
    if (out.max_price <= 0) fail('Max price must be greater than 0');
  }
  return out;
}

// Workshops, equipment & slots ------------------------------------------------

export function validateWorkshop(raw) {
  const b = obj(raw);
  const out = { wname: reqText(b, 'wname', 100), ...readAddress(b) };
  if (b.open_time) out.open_time = reqTime(b, 'open_time');
  if (b.close_time) out.close_time = reqTime(b, 'close_time');
  if (out.open_time && out.close_time && out.close_time <= out.open_time) {
    fail('Closing time must be after opening time');
  }
  if (b.working_days !== undefined) out.working_days = reqText(b, 'working_days', 60);
  optImg(b, out, 'Workshop logo');
  return out;
}

export function validateEquipment(raw) {
  const b = obj(raw);
  const out = {
    workshop_id: reqInt(b, 'workshop_id'),
    type_id: reqInt(b, 'type_id'),
    model: reqText(b, 'model', 100),
    condition: b.condition === undefined ? 'good' : reqEnum(b, 'condition', ['new', 'good', 'fair']),
    renting_price_per_hour: reqNum(b, 'renting_price_per_hour'),
    minimum_time_slot: reqInt(b, 'minimum_time_slot'),
    operational_status: b.operational_status === undefined
      ? 'operational'
      : reqEnum(b, 'operational_status', ['operational', 'maintenance', 'out_of_service']),
  };
  if (out.workshop_id <= 0) fail('Please choose a workshop');
  if (out.type_id <= 0) fail('Please choose a machine type');
  if (out.renting_price_per_hour <= 0) fail('Hourly rate must be greater than 0');
  if (out.minimum_time_slot < 1 || out.minimum_time_slot > 1440) {
    fail('Minimum booking slot must be between 1 and 1440 minutes');
  }
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out, 'Machine photo');
  return out;
}

export function validateCapabilityRate(raw) {
  const units_per_hour = reqNum(obj(raw), 'units_per_hour');
  if (units_per_hour <= 0) fail('Units per hour must be greater than 0');
  return { units_per_hour };
}

export function validateSlots(raw) {
  const b = obj(raw);
  const from_date = typeof b.from_date === 'string' && ISO_DATE_RE.test(b.from_date)
    ? b.from_date
    : fail('Start date must be a valid date');
  const to_date = typeof b.to_date === 'string' && ISO_DATE_RE.test(b.to_date)
    ? b.to_date
    : fail('End date must be a valid date');
  const start_time = reqTime(b, 'start_time');
  const end_time = reqTime(b, 'end_time');
  if (end_time <= start_time) fail('End time must be after start time');
  if (to_date < from_date) fail('End date must not be before start date');
  if ((Date.parse(to_date) - Date.parse(from_date)) / 864e5 >= 90) fail('Publish at most 90 days at a time');
  return { from_date, to_date, start_time, end_time };
}

export function validateSlotEdit(raw) {
  const b = obj(raw);
  const start_time = reqDate(b, 'start_time');
  const end_time = reqDate(b, 'end_time');
  if (start_time <= new Date()) fail('Start time must be in the future');
  if (end_time <= start_time) fail('End time must be after start time');
  return { start_time, end_time };
}

export const validateBookingDecision = (raw) => ({
  decision: reqEnum(obj(raw), 'decision', ['accepted', 'rejected']),
});

export function validateRating(raw) {
  const b = obj(raw);
  const rating = reqInt(b, 'rating');
  if (rating < 1 || rating > 5) fail('Rating must be between 1 and 5');
  const out = { rating };
  const comment = optText(b, 'comment');
  if (comment !== undefined) out.comment = comment;
  return out;
}

export function validateComplaint(raw) {
  const b = obj(raw);
  return {
    type: reqEnum(b, 'type', ['damage', 'late_return', 'no_show', 'misuse', 'other'], 'Problem type'),
    description: reqText(b, 'description', undefined, 'Complaint description'),
  };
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
  if (out.eid <= 0) fail('Please choose a machine');
  if (out.proposed_end <= out.proposed_start) fail('Proposed end time must be after proposed start time');
  if (out.proposed_price_per_hour <= 0) fail('Proposed hourly price must be greater than 0');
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
  if (out.proposed_end <= out.proposed_start) fail('Proposed end time must be after proposed start time');
  if (out.proposed_price_per_hour <= 0) fail('Proposed hourly price must be greater than 0');
  const message = optText(b, 'message');
  if (message !== undefined) out.message = message;
  return out;
}

// Buyer & business owner ------------------------------------------------------

export function validateBuyerProfile(raw) {
  const b = obj(raw);
  return {
    fname: reqText(b, 'fname', 50),
    lname: reqText(b, 'lname', 50),
    phone_number: reqPhone(b),
    ...readAddress(b),
  };
}

export function validateBuyerOrder(raw) {
  const b = obj(raw);
  if (!Array.isArray(b.items) || !b.items.length) fail('Your cart is empty');
  const items = b.items.map((item) => {
    const entry = obj(item, 'Each cart item must be valid');
    const pid = reqInt(entry, 'pid');
    const qty = reqInt(entry, 'qty');
    if (pid <= 0) fail('Invalid product in cart');
    if (qty <= 0) fail('Quantity must be at least 1');
    return { pid, qty };
  });
  return { items, method: reqEnum(b, 'method', ['card', 'cash']) };
}

export function validateStorefront(raw) {
  const b = obj(raw);
  const out = { brand_name: reqText(b, 'brand_name', 80) };
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out, 'Brand logo');
  return out;
}

export function validateProduct(raw) {
  const b = obj(raw);
  const out = {
    store_id: reqInt(b, 'store_id'),
    pname: reqText(b, 'pname', 100),
    price: reqNum(b, 'price'),
    stock_qty: reqInt(b, 'stock_qty'),
  };
  if (out.price <= 0) fail('Price must be greater than 0');
  if (out.stock_qty < 0) fail('Stock quantity cannot be negative');
  if (b.pid !== undefined) out.pid = reqInt(b, 'pid');
  const type = optText(b, 'type', 50);
  if (type !== undefined) out.type = type;
  if (b.weight !== undefined) {
    out.weight = reqNum(b, 'weight');
    if (out.weight <= 0) fail('Weight must be greater than 0');
  }
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  optImg(b, out, 'Product photo');
  return out;
}

export function validateProductListed(raw) {
  const b = obj(raw);
  if (typeof b.is_listed !== 'boolean') fail('Listing status must be true or false');
  return { is_listed: b.is_listed };
}

export function validateBoOrdersQuery(raw) {
  const q = qObj(raw);
  return typeof q.status === 'string' && q.status ? { status: q.status } : {};
}

export const validateBoOrderStatus = (raw) => ({
  status: reqEnum(obj(raw), 'status', ['shipped', 'delivered']),
});

export function validateBoBooking(raw) {
  const b = obj(raw);
  const out = {
    eid: reqInt(b, 'eid'),
    start_time: reqDate(b, 'start_time'),
    end_time: reqDate(b, 'end_time'),
    method: reqEnum(b, 'method', ['card', 'cash']),
  };
  if (out.eid <= 0) fail('Please choose a machine');
  if (out.end_time <= out.start_time) fail('End time must be after start time');
  return out;
}

export function validateRecommendationsQuery(raw) {
  const q = qObj(raw);
  const out = {
    capability_id: reqInt(q, 'capability_id', true),
    quantity: reqInt(q, 'quantity', true),
    desired_start: reqDate(q, 'desired_start'),
    desired_end: reqDate(q, 'desired_end'),
  };
  if (out.quantity <= 0) fail('Quantity must be greater than 0');
  if (out.desired_end <= out.desired_start) fail('End time must be after start time');
  if (q.max_budget_per_hour !== undefined && q.max_budget_per_hour !== '') {
    out.max_budget_per_hour = reqNum(q, 'max_budget_per_hour', true);
    if (out.max_budget_per_hour <= 0) fail('Max budget per hour must be greater than 0');
  }
  return out;
}

export function validateBoRequest(raw) {
  const b = obj(raw);
  const request_purpose = reqEnum(b, 'request_purpose', ['equipment', 'production']);
  const out = {
    request_purpose,
    desired_start: reqDate(b, 'desired_start'),
    desired_end: reqDate(b, 'desired_end'),
  };
  if (out.desired_start <= new Date()) fail('Start time must be in the future');
  if (out.desired_end <= out.desired_start) fail('End time must be after start time');
  const eqName = optText(b, 'equipment_name', 100);
  if (eqName !== undefined) out.equipment_name = eqName;
  const description = optText(b, 'description');
  if (description !== undefined) out.description = description;
  const unit = optText(b, 'unit', 20);
  if (unit !== undefined) out.unit = unit;
  if (b.max_budget_per_hour !== undefined) {
    out.max_budget_per_hour = reqNum(b, 'max_budget_per_hour');
    if (out.max_budget_per_hour <= 0) fail('Max budget per hour must be greater than 0');
  }
  if (b.quantity !== undefined) {
    out.quantity = reqInt(b, 'quantity', true);
    if (out.quantity <= 0) fail('Quantity must be greater than 0');
  }
  if (request_purpose === 'equipment') {
    out.type_id = reqInt(b, 'type_id');
    if (out.type_id <= 0) fail('Please choose a machine type');
    out.capability_id = null;
  } else {
    out.capability_id = reqInt(b, 'capability_id');
    if (out.capability_id <= 0) fail('Please choose a job');
    out.type_id = null;
    if (out.quantity === undefined) fail('Quantity is required for production requests');
    if (!out.unit) fail('Unit is required when quantity is specified');
  }
  return out;
}

export const validatePaymentMethod = (raw) => ({
  method: reqEnum(obj(raw), 'method', ['card', 'cash']),
});

// Admin moderation ------------------------------------------------------------

export function validateComplaintsQuery(raw) {
  const q = qObj(raw);
  return { status: typeof q.status === 'string' ? q.status : '' };
}

export function validateComplaintDecision(raw) {
  const b = obj(raw);
  const action_taken = typeof b.action_taken === 'string' && b.action_taken.trim()
    ? b.action_taken.trim()
    : fail('Please describe the action taken');
  const out = {
    status: reqEnum(b, 'status', ['resolved', 'dismissed']),
    action_taken,
    resolution_note: optText(b, 'resolution_note') || null,
    suspend_until: null,
  };
  if (b.suspend_until !== undefined && b.suspend_until !== null) {
    if (out.status !== 'resolved') fail('Only an upheld complaint can suspend the business owner');
    const date = reqDate(b, 'suspend_until');
    if (date <= new Date()) fail('Suspension end date must be in the future');
    out.suspend_until = date;
  }
  return out;
}

export function validateEquipmentType(raw) {
  const b = obj(raw);
  const type_name = reqText(b, 'type_name', 60);
  const default_image_url = b.default_image_url == null
    ? null
    : optText(b, 'default_image_url', 500) || null;
  return { type_name, default_image_url };
}

export function validateCapability(raw) {
  const b = obj(raw);
  return {
    operation: reqText(b, 'operation', 60),
    material: reqText(b, 'material', 60),
  };
}

export const validateEquipmentListing = (raw) => ({
  status: reqEnum(obj(raw), 'status', ['listed', 'removed'], 'Listing status'),
});
