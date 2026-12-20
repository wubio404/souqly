export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    if (details !== undefined) this.details = details;
  }
}

const UNIQUE_MESSAGES = {
  users_email_key: 'An account with this email already exists',
  storefronts_brand_name_key: 'This brand name is already taken',
  products_store_id_pname_key: 'This brand already has a product with that name',
  equipment_types_type_name_key: 'This machine type already exists',
  capabilities_operation_material_key: 'This job and material combination already exists',
  bookings_offer_id_key: 'An offer can only be booked once',
  availability_slots_eid_start_time_key: 'A time slot already exists for that machine at that start time',
  payments_order_id_key: 'A payment already exists for this order',
  payments_booking_id_key: 'A payment already exists for this booking',
  complaints_booking_id_key: 'A complaint was already filed for this booking',
  reviews_kind_order_id_key: 'You already rated this order',
  reviews_kind_booking_id_key: 'You already rated this booking',
};

const CHECK_MESSAGES = {
  users_user_type_check: 'Account type must be buyer, business owner, workshop owner, or admin',
  users_account_status_check: 'Account status must be active, suspended, or banned',
  chk_users_phone_required: 'Phone number is required for buyer, business owner, and workshop owner accounts',
  chk_users_suspended_until: 'Suspension end date is required when suspending a user and must be empty otherwise',
  products_weight_check: 'Weight must be greater than 0',
  products_price_check: 'Price must be greater than 0',
  products_stock_qty_check: 'Stock quantity cannot be negative',
  chk_products_admin_unlisted: 'An admin-unlisted product cannot be marked listed without clearing the admin lock',
  product_orders_status_check: 'Order status must be pending, paid, shipped, delivered, or cancelled',
  chk_orders_delivered_at: 'Delivery timestamp is required for delivered orders and must be empty otherwise',
  order_items_qty_check: 'Quantity must be at least 1',
  order_items_unit_price_check: 'Unit price must be greater than 0',
  order_items_item_status_check: 'Order item status must be pending, paid, shipped, delivered, or cancelled',
  chk_order_items_delivered_at: 'Item delivery timestamp is required for delivered items and must be empty otherwise',
  workshops_check: 'Closing time must be after opening time',
  equipment_condition_check: 'Condition must be new, good, or fair',
  equipment_renting_price_per_hour_check: 'Hourly rate must be greater than 0',
  equipment_minimum_time_slot_check: 'Minimum booking slot must be at least 1 minute',
  equipment_operational_status_check: 'Operational status must be operational, maintenance, or out of service',
  equipment_status_check: 'Listing status must be listed or removed',
  chk_equipment_admin_unlisted: 'An admin-unlisted machine cannot be marked listed without clearing the admin lock',
  equipment_capabilities_units_per_hour_check: 'Units per hour must be greater than 0',
  requests_request_purpose_check: 'Request purpose must be equipment or production',
  requests_quantity_check: 'Quantity must be greater than 0',
  requests_max_budget_per_hour_check: 'Max budget per hour must be greater than 0',
  requests_status_check: 'Request status must be open, fulfilled, or closed',
  requests_check: 'End time must be after start time',
  chk_requests_purpose_fields: 'Equipment requests require a machine type (with no job), and production requests require a job and quantity (with no machine type)',
  chk_requests_production_unit: 'Unit is required when quantity is specified on a production request',
  offers_proposed_price_per_hour_check: 'Proposed hourly price must be greater than 0',
  offers_status_check: 'Offer status must be pending, accepted, rejected, or withdrawn',
  offers_check: 'Proposed end time must be after proposed start time',
  bookings_price_per_hour_check: 'Hourly price must be greater than 0',
  bookings_status_check: 'Booking status must be pending, accepted, rejected, completed, or cancelled',
  bookings_check: 'End time must be after start time',
  availability_slots_status_check: 'Slot status must be available, booked, or blocked',
  availability_slots_check: 'End time must be after start time',
  availability_slots_check1: 'Booked slots must reference a booking, and available or blocked slots cannot have one',
  payments_kind_check: 'Payment kind must be order or booking',
  payments_amount_check: 'Payment amount cannot be negative',
  payments_method_check: 'Payment method must be card, cash, or wallet',
  payments_status_check: 'Payment status must be pending, paid, or refunded',
  chk_payments_payment_date: 'Payment date is required for paid or refunded payments and must be empty for pending payments',
  payments_check: 'Order payments must reference an order, and booking payments must reference a booking',
  complaints_status_check: 'Complaint status must be open, resolved, or dismissed',
  complaints_check: 'Handled complaints must be assigned to an admin',
  chk_complaints_action_taken: 'Please describe the action taken when resolving or dismissing a complaint',
  reviews_kind_check: 'Review kind must be product, equipment, or business owner',
  reviews_rating_check: 'Rating must be between 1 and 5',
  reviews_check: 'Product reviews must reference an order, and booking reviews must reference a booking',
};

const FK_MESSAGES = {
  admins_user_id_fkey: ['Admin user account was not found', 'This user is still linked to an admin record'],
  admins_created_by_fkey: ['Creating admin account was not found', 'This admin is referenced by other admin accounts'],
  buyers_user_id_fkey: ['Buyer account was not found', 'This user is still linked to a buyer profile'],
  business_owners_user_id_fkey: ['Business owner account was not found', 'This user is still linked to a business owner profile'],
  workshop_owners_user_id_fkey: ['Workshop owner account was not found', 'This user is still linked to a workshop owner profile'],
  storefronts_owner_id_fkey: ['Business owner account was not found', 'Cannot delete this account while storefronts still exist'],
  products_store_id_fkey: ['Selected storefront was not found', 'Cannot delete this storefront while products still exist'],
  product_orders_buyer_id_fkey: ['Buyer account was not found', 'Cannot delete this buyer while orders still exist'],
  order_items_order_id_fkey: ['Order was not found', 'Cannot delete this order while items still exist'],
  order_items_pid_fkey: ['Selected product was not found', 'This product cannot be removed because it appears in existing orders'],
  workshops_owner_id_fkey: ['Workshop owner account was not found', 'Cannot delete this account while workshops still exist'],
  equipment_workshop_id_fkey: ['Selected workshop was not found', 'Cannot delete this workshop while machines still exist'],
  equipment_type_id_fkey: ['Selected machine type was not found', 'Machines still use this machine type'],
  equipment_capabilities_eid_fkey: ['Selected machine was not found', 'This machine still has registered capabilities'],
  equipment_capabilities_capability_id_fkey: ['Selected job was not found', 'Machines still use this job'],
  requests_business_owner_id_fkey: ['Business owner account was not found', 'Cannot delete this account while requests still exist'],
  requests_type_id_fkey: ['Selected machine type was not found', 'Requests still use this machine type'],
  requests_capability_id_fkey: ['Selected job was not found', 'Requests still use this job'],
  offers_request_id_fkey: ['Selected request was not found', 'Cannot delete this request while offers still exist'],
  offers_eid_fkey: ['Selected machine was not found', 'This machine cannot be removed because it has submitted offers'],
  bookings_business_owner_id_fkey: ['Business owner account was not found', 'Cannot delete this account while bookings still exist'],
  bookings_eid_fkey: ['Selected machine was not found', 'This machine cannot be removed because it has bookings'],
  bookings_offer_id_fkey: ['Selected offer was not found', 'This offer is already linked to a booking'],
  availability_slots_eid_fkey: ['Selected machine was not found', 'This machine still has availability slots'],
  availability_slots_booking_id_fkey: ['Selected booking was not found', 'Availability slots still reference this booking'],
  payments_order_id_fkey: ['Selected order was not found', 'This order still has a payment record'],
  payments_booking_id_fkey: ['Selected booking was not found', 'This booking still has a payment record'],
  complaints_booking_id_fkey: ['Selected booking was not found', 'This booking has an existing complaint and cannot be deleted'],
  complaints_admin_id_fkey: ['Selected admin was not found', 'Complaints still reference this admin'],
  reviews_reviewer_id_fkey: ['Reviewer account was not found', 'Cannot delete this account while reviews still exist'],
  reviews_order_id_fkey: ['Selected order was not found', 'This order still has a review'],
  reviews_booking_id_fkey: ['Selected booking was not found', 'This booking still has a review'],
};

const COLUMN_LABELS = {
  email: 'Email',
  password_hash: 'Password',
  fname: 'First name',
  lname: 'Last name',
  phone_number: 'Phone number',
  user_type: 'Account type',
  account_status: 'Account status',
  street: 'Street address',
  city: 'City',
  governorate: 'Governorate',
  brand_name: 'Brand name',
  pname: 'Product name',
  price: 'Price',
  stock_qty: 'Stock quantity',
  wname: 'Workshop name',
  open_time: 'Opening time',
  close_time: 'Closing time',
  working_days: 'Working days',
  type_id: 'Machine type',
  type_name: 'Machine type',
  model: 'Machine model',
  condition: 'Condition',
  renting_price_per_hour: 'Hourly rate',
  minimum_time_slot: 'Minimum booking slot',
  operational_status: 'Operational status',
  units_per_hour: 'Units per hour',
  operation: 'Job operation',
  material: 'Material',
  request_purpose: 'Request purpose',
  desired_start: 'Start time',
  desired_end: 'End time',
  proposed_start: 'Proposed start time',
  proposed_end: 'Proposed end time',
  proposed_price_per_hour: 'Proposed hourly price',
  start_time: 'Start time',
  end_time: 'End time',
  price_per_hour: 'Hourly price',
  amount: 'Amount',
  method: 'Payment method',
  type: 'Complaint type',
  description: 'Description',
  rating: 'Rating',
  qty: 'Quantity',
  unit_price: 'Unit price',
  workshop_id: 'Workshop',
  capability_id: 'Job',
  store_id: 'Storefront',
  eid: 'Machine',
};

const CONFLICT_P0001_PREFIXES = [
  'This order can no longer be cancelled',
  'This order can no longer be cancelled because some items have already shipped',
  'This booking was already answered',
  'This request is no longer open',
  'This offer is no longer pending',
  'Selected time is not fully available',
  'A product in your cart is no longer available',
  'A product in your cart no longer exists',
  '“',
  'Not enough stock for ',
];

function formatPgError(err) {
  switch (err.code) {
    case '23505': {
      const msg = UNIQUE_MESSAGES[err.constraint];
      if (msg) return { status: 409, error: msg };
      return { status: 409, error: 'A record with these details already exists' };
    }
    case '23514': {
      const msg = CHECK_MESSAGES[err.constraint];
      return { status: 400, error: msg || 'One or more values are outside the allowed rules' };
    }
    case '23503': {
      const pair = FK_MESSAGES[err.constraint];
      const isReferenced = /still referenced/i.test(err.detail || '');
      if (pair) return { status: isReferenced ? 409 : 400, error: isReferenced ? pair[1] : pair[0] };
      return {
        status: isReferenced ? 409 : 400,
        error: isReferenced ? 'This item is still in use and cannot be removed' : 'The selected item could not be found',
      };
    }
    case '23502': {
      const label = COLUMN_LABELS[err.column] || 'Required field';
      return { status: 400, error: `${label} is required` };
    }
    case '22P02': {
      const raw = String(err.message || '').toLowerCase();
      if (raw.includes('integer')) return { status: 400, error: 'Please enter a whole number' };
      if (raw.includes('numeric')) return { status: 400, error: 'Please enter a valid number' };
      if (raw.includes('timestamp') || raw.includes('date') || raw.includes('time')) {
        return { status: 400, error: 'Please enter a valid date and time' };
      }
      if (raw.includes('boolean')) return { status: 400, error: 'Please choose true or false' };
      return { status: 400, error: 'One or more values have an invalid format' };
    }
    case '22001':
      return { status: 400, error: 'One of the text fields exceeds the maximum allowed length' };
    case '22003':
      return { status: 400, error: 'One of the numeric values is too large' };
    case 'P0001': {
      const clean = String(err.message || '').trim() || 'This action could not be completed';
      const isConflict = CONFLICT_P0001_PREFIXES.some((p) => clean.startsWith(p));
      return { status: isConflict ? 409 : 400, error: clean };
    }
    default:
      return null;
  }
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (err instanceof HttpError) {
    return res.status(err.status).json(err.details ? { error: err.message, details: err.details } : { error: err.message });
  }

  const mapped = formatPgError(err);
  if (mapped) {
    return res.status(mapped.status).json({ error: mapped.error });
  }

  if (err.name === 'MulterError') {
    const error = err.code === 'LIMIT_FILE_SIZE'
      ? 'File is too large (max 5 MB)'
      : err.code === 'LIMIT_UNEXPECTED_FILE'
        ? 'Unexpected upload field'
        : 'Invalid file upload';
    return res.status(400).json({ error });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong. Please try again.' });
}
