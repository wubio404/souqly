import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const router = Router();
router.use(requireAuth);

// name -> SQL function, allowed roles, and whether it takes p_owner_id.
// Admins get platform-wide rows (NULL); owners only see their own storefronts or equipment.
const reports = {
  'users-by-role': { fn: 'rpt_users_by_role', roles: ['admin'] },
  orders: { fn: 'rpt_orders', roles: ['admin'] },
  'product-prices': { fn: 'rpt_product_prices', roles: ['admin'] },
  bookings: { fn: 'rpt_bookings', roles: ['admin'] },
  'equipment-prices': { fn: 'rpt_equipment_prices', roles: ['admin'] },
  ratings: { fn: 'rpt_ratings', roles: ['admin'] },
  utilisation: { fn: 'rpt_utilisation', roles: ['admin', 'workshop_owner'], scoped: true },
  complaints: { fn: 'rpt_complaints', roles: ['admin'] },
  offers: { fn: 'rpt_offers', roles: ['admin'] },
  'top-storefronts': { fn: 'rpt_top_storefronts', roles: ['admin', 'business_owner'], scoped: true },
  'equipment-performance': { fn: 'rpt_equipment_performance', roles: ['admin', 'workshop_owner'], scoped: true },
  'business-owner-trust': { fn: 'rpt_business_owner_trust', roles: ['admin'] },
  'monthly-sales': { fn: 'rpt_monthly_sales', roles: ['admin', 'business_owner'], scoped: true },
  'top-products': { fn: 'rpt_top_products', roles: ['business_owner'], scoped: true },
};

router.get('/:name', async (req, res) => {
  const report = Object.hasOwn(reports, req.params.name) ? reports[req.params.name] : null;
  if (!report || !req.user || !report.roles.includes(req.user.user_type)) throw new HttpError(403, 'Not allowed');
  const owner = req.user.user_type === 'admin' ? null : req.user.user_id;
  const { rows } = report.scoped
    ? await query(`SELECT * FROM ${report.fn}($1)`, [owner])
    : await query(`SELECT * FROM ${report.fn}()`);
  res.json(rows);
});
