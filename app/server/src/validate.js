import { HttpError } from './middleware/error.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const INT_MAX = 2147483647;
const SIGNUP_TYPES = ['buyer', 'business_owner', 'workshop_owner'];
const STATUSES = ['active', 'banned', 'suspended'];
const CONDITIONS = ['new', 'good', 'fair'];
const OP_STATUSES = ['operational', 'maintenance', 'out_of_service'];
const DECISIONS = ['accepted', 'rejected'];
const METHODS = ['card', 'cash', 'wallet'];
const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled'];
const BO_ORDER_UPDATES = ['shipped', 'delivered'];
const REQUEST_PURPOSES = ['equipment', 'production'];
const COMPLAINT_STATUSES = ['open', 'resolved', 'dismissed'];
const COMPLAINT_DECISIONS = ['resolved', 'dismissed'];
const EQUIPMENT_LISTING = ['listed', 'removed'];

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

function failIfErrors(errors) {
  if (errors.length) throw new HttpError(400, 'Invalid input', errors);
}

function readObject(v, path = 'body') {
  if (!isObject(v)) throw new HttpError(400, 'Invalid input', [`${path}: Expected an object`]);
  return v;
}

function requiredText(obj, key, max, errors, path = key) {
  const v = obj[key];
  if (typeof v !== 'string') return errors.push(`${path}: Expected a string`), '';
  const trimmed = v.trim();
  if (!trimmed) return errors.push(`${path}: Required`), '';
  if (trimmed.length > max) return errors.push(`${path}: Must be at most ${max} characters`), '';
  return trimmed;
}

function optionalText(obj, key, max, errors, path = key) {
  const v = obj[key];
  if (v === undefined) return undefined;
  if (typeof v !== 'string') return errors.push(`${path}: Expected a string`), undefined;
  const trimmed = v.trim();
  if (max !== undefined && trimmed.length > max) {
    return errors.push(`${path}: Must be at most ${max} characters`), undefined;
  }
  return trimmed;
}

function readImageUrl(obj, errors, out, path = 'image_url') {
  if (obj.image_url === undefined) return;
  if (obj.image_url === null) return void (out.image_url = null);
  const v = optionalText(obj, 'image_url', 500, errors, path);
  if (v !== undefined) out.image_url = v || null;
}

function readPassword(obj, key, errors) {
  const v = obj[key];
  if (typeof v !== 'string') return errors.push(`${key}: Expected a string`), '';
  if (v.length < 8) return errors.push(`${key}: Password must be at least 8 characters`), '';
  if (v.length > 72) return errors.push(`${key}: Must be at most 72 characters`), '';
  return v;
}

function readEmail(obj, errors) {
  const v = obj.email;
  if (typeof v !== 'string') return errors.push('email: Expected a string'), '';
  const email = v.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return errors.push('email: Invalid email'), '';
  if (email.length > 120) return errors.push('email: Must be at most 120 characters'), '';
  return email;
}

function readTime(obj, key, errors, path) {
  const v = obj[key];
  if (v === undefined || v === '') return v;
  if (typeof v !== 'string') return errors.push(`${path}: Expected a string`), undefined;
  if (!TIME_RE.test(v)) return errors.push(`${path}: Use HH:MM`), undefined;
  return v;
}

function readHhmm(obj, key, required, errors) {
  const v = obj[key];
  if (v === undefined) {
    if (required) errors.push(`${key}: Required`);
    return undefined;
  }
  if (typeof v !== 'string') return errors.push(`${key}: Expected a string`), undefined;
  if (!TIME_RE.test(v)) return errors.push(`${key}: Use HH:MM`), undefined;
  return v;
}

function readNumber(obj, key, min, max, exclusiveMin, errors, coerce = false, path = key) {
  const v = obj[key];
  let n;
  if (coerce) {
    if ((typeof v !== 'string' && typeof v !== 'number') || (typeof v === 'string' && v.trim() === '')) {
      return errors.push(`${path}: Expected a number`), undefined;
    }
    n = Number(v);
  } else {
    if (typeof v !== 'number') return errors.push(`${path}: Expected a number`), undefined;
    n = v;
  }
  if (!Number.isFinite(n)) return errors.push(`${path}: Expected a number`), undefined;
  if (exclusiveMin ? n <= min : n < min) return errors.push(`${path}: Must be ${exclusiveMin ? 'greater than' : 'at least'} ${min}`), undefined;
  if (max !== undefined && n > max) return errors.push(`${path}: Must be at most ${max}`), undefined;
  return n;
}

function readInt(obj, key, min, max, errors, coerce = false, path = key) {
  const n = readNumber(obj, key, min, max, false, errors, coerce, path);
  if (n === undefined) return undefined;
  if (!Number.isInteger(n)) return errors.push(`${path}: Expected an integer`), undefined;
  return n;
}

function readEnum(obj, key, allowed, errors, fallback) {
  const v = obj[key];
  if (v === undefined && fallback !== undefined) return fallback;
  if (!allowed.includes(v)) return errors.push(`${key}: Must be ${allowed.join(', ')}`), undefined;
  return v;
}

function readDate(obj, key, errors, requiredMessage) {
  const v = obj[key];
  if (typeof v !== 'string' && typeof v !== 'number' && !(v instanceof Date)) {
    return errors.push(`${key}: ${requiredMessage || 'Expected a date'}`), undefined;
  }
  if (v === '') return errors.push(`${key}: Invalid date`), undefined;
  const date = new Date(v);
  if (Number.isNaN(date.getTime())) return errors.push(`${key}: Invalid date`), undefined;
  return date;
}

function readIsoDate(obj, key, errors) {
  const v = obj[key];
  if (typeof v !== 'string') return errors.push(`${key}: Expected a string`), undefined;
  if (!ISO_DATE_RE.test(v)) return errors.push(`${key}: Invalid date`), undefined;
  const [y, m, d] = v.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return errors.push(`${key}: Invalid date`), undefined;
  }
  return v;
}

function readAccount(body, errors) {
  const out = {
    email: readEmail(body, errors),
    password: readPassword(body, 'password', errors),
    fname: requiredText(body, 'fname', 50, errors),
    lname: requiredText(body, 'lname', 50, errors),
  };
  const phone = optionalText(body, 'phone_number', 20, errors);
  if (phone !== undefined) out.phone_number = phone;
  return out;
}

function readAddress(obj, errors, prefix = '') {
  const p = (k) => (prefix ? `${prefix}.${k}` : k);
  return {
    street: requiredText(obj, 'street', 150, errors, p('street')),
    city: requiredText(obj, 'city', 60, errors, p('city')),
    governorate: requiredText(obj, 'governorate', 60, errors, p('governorate')),
  };
}

export function validateAccount(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = readAccount(body, errors);
  failIfErrors(errors);
  return out;
}

export function validateSignup(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = readAccount(body, errors);
  const type = body.user_type;

  if (!SIGNUP_TYPES.includes(type)) {
    errors.push('user_type: Must be buyer, business_owner, or workshop_owner');
    failIfErrors(errors);
  }
  out.user_type = type;

  if (type === 'buyer') {
    Object.assign(out, readAddress(body, errors));
  } else if (type === 'business_owner') {
    if (!isObject(body.storefront)) {
      errors.push('storefront: Expected an object');
    } else {
      const sf = {
        brand_name: requiredText(body.storefront, 'brand_name', 80, errors, 'storefront.brand_name'),
      };
      if (body.storefront.description !== undefined) {
        if (typeof body.storefront.description !== 'string') {
          errors.push('storefront.description: Expected a string');
        } else {
          sf.description = body.storefront.description;
        }
      }
      readImageUrl(body.storefront, errors, sf, 'storefront.image_url');
      out.storefront = sf;
    }
  } else {
    if (!isObject(body.workshop)) {
      errors.push('workshop: Expected an object');
    } else {
      const w = body.workshop;
      const ws = {
        wname: requiredText(w, 'wname', 100, errors, 'workshop.wname'),
        ...readAddress(w, errors, 'workshop'),
      };
      const open = readTime(w, 'open_time', errors, 'workshop.open_time');
      const close = readTime(w, 'close_time', errors, 'workshop.close_time');
      const days = optionalText(w, 'working_days', 60, errors, 'workshop.working_days');
      if (open !== undefined) ws.open_time = open;
      if (close !== undefined) ws.close_time = close;
      if (days !== undefined) ws.working_days = days;
      readImageUrl(w, errors, ws, 'workshop.image_url');
      out.workshop = ws;
    }
  }

  failIfErrors(errors);
  return out;
}

export function validateLogin(raw) {
  const body = readObject(raw);
  const errors = [];
  let email = '';
  if (typeof body.email !== 'string') {
    errors.push('email: Expected a string');
  } else {
    email = body.email.trim().toLowerCase();
  }
  let password = '';
  if (typeof body.password !== 'string') {
    errors.push('password: Expected a string');
  } else if (!body.password) {
    errors.push('password: Required');
  } else {
    password = body.password;
  }
  failIfErrors(errors);
  return { email, password };
}

export function validateChangePassword(raw) {
  const body = readObject(raw);
  const errors = [];
  let current_password = '';
  if (typeof body.current_password !== 'string') {
    errors.push('current_password: Expected a string');
  } else if (!body.current_password) {
    errors.push('current_password: Required');
  } else {
    current_password = body.current_password;
  }
  const new_password = readPassword(body, 'new_password', errors);
  failIfErrors(errors);
  return { current_password, new_password };
}

export function validateUserStatus(raw) {
  const body = readObject(raw);
  const errors = [];
  const status = readEnum(body, 'account_status', STATUSES, errors);

  let suspended_until = null;
  if (status === 'suspended') {
    const date = readDate(body, 'suspended_until', errors, 'Required when account_status is suspended');
    if (date) {
      if (date <= new Date()) errors.push('suspended_until: Must be in the future');
      else suspended_until = date;
    }
  }

  failIfErrors(errors);
  return { account_status: status, suspended_until };
}

export function validateUsersQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  let q = '';
  if (query.q !== undefined) {
    if (typeof query.q !== 'string') errors.push('q: Expected a string');
    else q = query.q;
  }
  let user_type;
  if (query.user_type !== undefined) {
    if (typeof query.user_type !== 'string') errors.push('user_type: Expected a string');
    else if (query.user_type !== '') user_type = query.user_type;
  }
  failIfErrors(errors);
  return user_type === undefined ? { q } : { q, user_type };
}

export function validateCatalogBrandsQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  const out = {};
  if (query.q !== undefined && query.q !== '') {
    const q = optionalText(query, 'q', 80, errors);
    if (q !== undefined) out.q = q;
  }
  if (query.type !== undefined && query.type !== '') {
    const type = optionalText(query, 'type', 50, errors);
    if (type !== undefined) out.type = type;
  }
  failIfErrors(errors);
  return out;
}

export function validateCatalogEquipmentQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  const out = {};
  if (query.type_id !== undefined && query.type_id !== '') {
    const v = readInt(query, 'type_id', 1, INT_MAX, errors, true);
    if (v !== undefined) out.type_id = v;
  }
  if (query.capability_id !== undefined && query.capability_id !== '') {
    const v = readInt(query, 'capability_id', 1, INT_MAX, errors, true);
    if (v !== undefined) out.capability_id = v;
  }
  if (query.city !== undefined && query.city !== '') {
    const v = optionalText(query, 'city', 60, errors);
    if (v !== undefined) out.city = v;
  }
  if (query.max_price !== undefined && query.max_price !== '') {
    const v = readNumber(query, 'max_price', 0, 99999999, false, errors, true);
    if (v !== undefined) out.max_price = v;
  }
  failIfErrors(errors);
  return out;
}

export function validateWorkshop(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    wname: requiredText(body, 'wname', 100, errors),
    ...readAddress(body, errors),
  };
  const open = readHhmm(body, 'open_time', false, errors);
  const close = readHhmm(body, 'close_time', false, errors);
  if (open !== undefined) out.open_time = open;
  if (close !== undefined) out.close_time = close;
  if (body.working_days !== undefined) {
    out.working_days = requiredText(body, 'working_days', 60, errors);
  }
  if (open && close && close <= open) {
    errors.push('close_time: Closing time must be after opening time');
  }
  readImageUrl(body, errors, out);
  failIfErrors(errors);
  return out;
}

export function validateEquipment(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    workshop_id: readInt(body, 'workshop_id', 1, INT_MAX, errors),
    type_id: readInt(body, 'type_id', 1, INT_MAX, errors),
    model: requiredText(body, 'model', 100, errors),
    condition: readEnum(body, 'condition', CONDITIONS, errors, 'good'),
    renting_price_per_hour: readNumber(body, 'renting_price_per_hour', 0, 99999999, true, errors),
    minimum_time_slot: readInt(body, 'minimum_time_slot', 1, 1440, errors),
    operational_status: readEnum(body, 'operational_status', OP_STATUSES, errors, 'operational'),
  };
  const description = optionalText(body, 'description', undefined, errors);
  if (description !== undefined) out.description = description;
  readImageUrl(body, errors, out);
  failIfErrors(errors);
  return out;
}

export function validateCapabilityRate(raw) {
  const body = readObject(raw);
  const errors = [];
  const units_per_hour = readNumber(body, 'units_per_hour', 0, 99999999, true, errors);
  failIfErrors(errors);
  return { units_per_hour };
}

export function validateSlots(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    from_date: readIsoDate(body, 'from_date', errors),
    to_date: readIsoDate(body, 'to_date', errors),
    start_time: readHhmm(body, 'start_time', true, errors),
    end_time: readHhmm(body, 'end_time', true, errors),
  };
  if (out.start_time && out.end_time && out.end_time <= out.start_time) {
    errors.push('end_time: End must be after start');
  }
  if (out.from_date && out.to_date) {
    if (out.to_date < out.from_date) {
      errors.push('to_date: To date must not be before from date');
    } else if ((Date.parse(out.to_date) - Date.parse(out.from_date)) / 864e5 >= 90) {
      errors.push('to_date: Publish at most 90 days at a time');
    }
  }
  failIfErrors(errors);
  return out;
}

export function validateBookingDecision(raw) {
  const body = readObject(raw);
  const errors = [];
  const decision = readEnum(body, 'decision', DECISIONS, errors);
  failIfErrors(errors);
  return { decision };
}

export function validateRating(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = { rating: readInt(body, 'rating', 1, 5, errors) };
  const comment = optionalText(body, 'comment', 1000, errors);
  if (comment !== undefined) out.comment = comment;
  failIfErrors(errors);
  return out;
}

export function validateComplaint(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    type: requiredText(body, 'type', 30, errors),
    description: requiredText(body, 'description', 2000, errors),
  };
  failIfErrors(errors);
  return out;
}

export function validateOffer(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    request_id: readInt(body, 'request_id', 1, INT_MAX, errors),
    eid: readInt(body, 'eid', 1, INT_MAX, errors),
    proposed_start: readDate(body, 'proposed_start', errors),
    proposed_end: readDate(body, 'proposed_end', errors),
    proposed_price_per_hour: readNumber(body, 'proposed_price_per_hour', 0, 99999999, true, errors),
  };
  const message = optionalText(body, 'message', 1000, errors);
  if (message !== undefined) out.message = message;
  if (out.proposed_start && out.proposed_end && out.proposed_end <= out.proposed_start) {
    errors.push('proposed_end: End must be after start');
  }
  failIfErrors(errors);
  return out;
}

export function validateBuyerProfile(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = readAddress(body, errors);
  const phone = optionalText(body, 'phone_number', 20, errors);
  if (phone !== undefined) out.phone_number = phone;
  failIfErrors(errors);
  return out;
}

export function validateBuyerOrder(raw) {
  const body = readObject(raw);
  const errors = [];
  const items = [];
  if (!Array.isArray(body.items)) {
    errors.push('items: Expected an array');
  } else if (body.items.length < 1) {
    errors.push('items: Your cart is empty');
  } else if (body.items.length > 100) {
    errors.push('items: Must contain at most 100 items');
  } else {
    body.items.forEach((item, i) => {
      if (!isObject(item)) {
        errors.push(`items.${i}: Expected an object`);
      } else {
        items.push({
          pid: readInt(item, 'pid', 1, INT_MAX, errors, false, `items.${i}.pid`),
          qty: readInt(item, 'qty', 1, 1000, errors, false, `items.${i}.qty`),
        });
      }
    });
  }
  const method = readEnum(body, 'method', METHODS, errors);
  failIfErrors(errors);
  return { items, method };
}

export function validateStorefront(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = { brand_name: requiredText(body, 'brand_name', 80, errors) };
  const description = optionalText(body, 'description', undefined, errors);
  if (description !== undefined) out.description = description;
  readImageUrl(body, errors, out);
  failIfErrors(errors);
  return out;
}

export function validateProduct(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    store_id: readInt(body, 'store_id', 1, INT_MAX, errors),
    pname: requiredText(body, 'pname', 100, errors),
    price: readNumber(body, 'price', 0, 99999999, true, errors),
    stock_qty: readInt(body, 'stock_qty', 0, 1_000_000, errors),
  };
  if (body.pid !== undefined) out.pid = readInt(body, 'pid', 1, INT_MAX, errors);
  const type = optionalText(body, 'type', 50, errors);
  if (type !== undefined) out.type = type;
  if (body.weight !== undefined) out.weight = readNumber(body, 'weight', 0, 99999, true, errors);
  const description = optionalText(body, 'description', undefined, errors);
  if (description !== undefined) out.description = description;
  readImageUrl(body, errors, out);
  failIfErrors(errors);
  return out;
}

export function validateProductListed(raw) {
  const body = readObject(raw);
  const errors = [];
  if (typeof body.is_listed !== 'boolean') errors.push('is_listed: Expected a boolean');
  failIfErrors(errors);
  return { is_listed: body.is_listed };
}

export function validateBoOrdersQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  if (query.status === undefined) return {};
  if (query.status === '') return { status: '' };
  const status = readEnum(query, 'status', ORDER_STATUSES, errors);
  failIfErrors(errors);
  return { status };
}

export function validateBoOrderStatus(raw) {
  const body = readObject(raw);
  const errors = [];
  const status = readEnum(body, 'status', BO_ORDER_UPDATES, errors);
  failIfErrors(errors);
  return { status };
}

export function validateBoBooking(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = {
    eid: readInt(body, 'eid', 1, INT_MAX, errors),
    start_time: readDate(body, 'start_time', errors),
    end_time: readDate(body, 'end_time', errors),
    method: readEnum(body, 'method', METHODS, errors),
  };
  if (out.start_time && out.end_time && out.end_time <= out.start_time) {
    errors.push('end_time: End must be after start');
  }
  failIfErrors(errors);
  return out;
}

export function validateRecommendationsQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  const out = {
    capability_id: readInt(query, 'capability_id', 1, 1_000_000_000, errors, true),
    quantity: readInt(query, 'quantity', 1, 1_000_000_000, errors, true),
    desired_start: readDate(query, 'desired_start', errors),
    desired_end: readDate(query, 'desired_end', errors),
  };
  if (query.max_budget_per_hour !== undefined) {
    out.max_budget_per_hour = readNumber(query, 'max_budget_per_hour', 0, undefined, true, errors, true);
  }
  if (out.desired_start && out.desired_end && out.desired_end <= out.desired_start) {
    errors.push('desired_end: End must be after start');
  }
  failIfErrors(errors);
  return out;
}

export function validateBoRequest(raw) {
  const body = readObject(raw);
  const errors = [];
  const purpose = body.request_purpose;
  const out = {
    desired_start: readDate(body, 'desired_start', errors),
    desired_end: readDate(body, 'desired_end', errors),
  };
  const equipment_name = optionalText(body, 'equipment_name', 100, errors);
  const description = optionalText(body, 'description', undefined, errors);
  const unit = optionalText(body, 'unit', 20, errors);
  if (equipment_name !== undefined) out.equipment_name = equipment_name;
  if (description !== undefined) out.description = description;
  if (unit !== undefined) out.unit = unit;
  if (body.max_budget_per_hour !== undefined) {
    out.max_budget_per_hour = readNumber(body, 'max_budget_per_hour', 0, 99999999, true, errors);
  }
  if (out.desired_start && out.desired_end && out.desired_end <= out.desired_start) {
    errors.push('desired_end: End must be after start');
  }

  if (!REQUEST_PURPOSES.includes(purpose)) {
    errors.push('request_purpose: Must be equipment or production');
    failIfErrors(errors);
  }
  out.request_purpose = purpose;

  if (purpose === 'equipment') {
    out.type_id = readInt(body, 'type_id', 1, INT_MAX, errors);
    if (body.quantity !== undefined) {
      out.quantity = readInt(body, 'quantity', 1, 1_000_000_000, errors, true);
    }
  } else {
    out.capability_id = readInt(body, 'capability_id', 1, INT_MAX, errors);
    out.quantity = readInt(body, 'quantity', 1, 1_000_000_000, errors, true);
  }
  failIfErrors(errors);
  return out;
}

export function validatePaymentMethod(raw) {
  const body = readObject(raw);
  const errors = [];
  const method = readEnum(body, 'method', METHODS, errors);
  failIfErrors(errors);
  return { method };
}

export function validateComplaintsQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  let status = '';
  if (query.status !== undefined && query.status !== '') status = readEnum(query, 'status', COMPLAINT_STATUSES, errors);
  failIfErrors(errors);
  return { status };
}

export function validateComplaintDecision(raw) {
  const body = readObject(raw);
  const errors = [];
  const out = { status: readEnum(body, 'status', COMPLAINT_DECISIONS, errors) };
  out.action_taken = optionalText(body, 'action_taken', undefined, errors) || null;
  out.resolution_note = optionalText(body, 'resolution_note', undefined, errors) || null;
  out.suspend_until = null;
  if (body.suspend_until !== undefined && body.suspend_until !== null) {
    if (out.status !== 'resolved') {
      errors.push('suspend_until: Only an upheld complaint can suspend the business owner');
    } else {
      const date = readDate(body, 'suspend_until', errors);
      if (date && date <= new Date()) errors.push('suspend_until: Must be in the future');
      else if (date) out.suspend_until = date;
    }
  }
  failIfErrors(errors);
  return out;
}

export function validateSearchQuery(raw) {
  const query = isObject(raw) ? raw : {};
  const errors = [];
  const q = query.q === undefined ? '' : optionalText(query, 'q', 80, errors);
  failIfErrors(errors);
  return { q };
}

export function validateEquipmentListing(raw) {
  const body = readObject(raw);
  const errors = [];
  const status = readEnum(body, 'status', EQUIPMENT_LISTING, errors);
  failIfErrors(errors);
  return { status };
}
