// End-to-end API test. Needs a fresh `npm run db:reset` and the server on :4000.
// Run: node app/server/scripts/e2e.mjs   (it adds test rows: run db:reset again before a demo)
const B = 'http://localhost:4000/api';
const PW = 'Demo@123';
let pass = 0, fail = 0;
const fails = [];

function sess() { return { cookie: '' }; }
async function call(s, method, path, body) {
  const r = await fetch(B + path, {
    method,
    headers: { 'content-type': 'application/json', ...(s?.cookie ? { cookie: s.cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const sc = r.headers.get('set-cookie');
  if (s && sc) s.cookie = sc.split(';')[0];
  const t = await r.text();
  let j; try { j = t ? JSON.parse(t) : null; } catch { j = t; }
  return { status: r.status, body: j };
}
function ok(name, cond, info) {
  if (cond) pass++; else { fail++; fails.push(`${name} :: ${JSON.stringify(info)?.slice(0, 300)}`); }
}
const is = (name, res, code) => ok(name, res.status === code, { got: res.status, body: res.body });
const is4 = (name, res) => ok(name, res.status >= 400 && res.status < 500, { got: res.status, body: res.body });
async function login(email, pw = PW) { const s = sess(); const r = await call(s, 'POST', '/auth/login', { email, password: pw }); if (r.status !== 200) throw new Error(`login ${email} ${r.status} ${JSON.stringify(r.body)}`); return s; }
const iso = (d) => new Date(d).toISOString();
const dayStr = (d) => new Date(d).toISOString().slice(0, 10);

const anon = sess();
const uniq = Date.now().toString(36);

// ---------------- Auth ----------------
is('login wrong password', await call(sess(), 'POST', '/auth/login', { email: 'admin@souqly.local', password: 'nope1234' }), 401);
is4('login empty', await call(sess(), 'POST', '/auth/login', {}));
is4('signup buyer no address', await call(sess(), 'POST', '/auth/signup', { email: `b${uniq}@t.io`, password: 'Passw0rd!', fname: 'A', lname: 'B', user_type: 'buyer' }));
is4('signup short password', await call(sess(), 'POST', '/auth/signup', { email: `b${uniq}@t.io`, password: '123', fname: 'A', lname: 'B', user_type: 'buyer', street: 's', city: 'c', governorate: 'g' }));
is4('signup bad email', await call(sess(), 'POST', '/auth/signup', { email: 'bad', password: 'Passw0rd!', fname: 'A', lname: 'B', user_type: 'buyer', street: 's', city: 'c', governorate: 'g' }));
is4('signup as admin forbidden', await call(sess(), 'POST', '/auth/signup', { email: `x${uniq}@t.io`, password: 'Passw0rd!', fname: 'A', lname: 'B', user_type: 'admin' }));
is4('signup whitespace names', await call(sess(), 'POST', '/auth/signup', { email: `w${uniq}@t.io`, password: 'Passw0rd!', fname: '  ', lname: 'B', user_type: 'buyer', street: 's', city: 'c', governorate: 'g' }));
const nb = sess();
is('signup buyer ok', await call(nb, 'POST', '/auth/signup', { email: `b${uniq}@t.io`, password: 'Passw0rd!', fname: 'Test', lname: 'Buyer', user_type: 'buyer', street: '1 St', city: 'Giza', governorate: 'Giza' }), 201);
is('signup duplicate email', await call(sess(), 'POST', '/auth/signup', { email: `B${uniq}@t.io`, password: 'Passw0rd!', fname: 'T', lname: 'B', user_type: 'buyer', street: 's', city: 'c', governorate: 'g' }), 409);
is4('signup BO duplicate brand', await call(sess(), 'POST', '/auth/signup', { email: `bo${uniq}@t.io`, password: 'Passw0rd!', fname: 'T', lname: 'B', user_type: 'business_owner', storefront: { brand_name: (await call(anon, 'GET', '/catalog/brands')).body[0].brand_name } }));
const nbo = sess();
is('signup BO ok', await call(nbo, 'POST', '/auth/signup', { email: `bo${uniq}@t.io`, password: 'Passw0rd!', fname: 'New', lname: 'Owner', user_type: 'business_owner', storefront: { brand_name: `Brand ${uniq}` } }), 201);
is4('signup WO close<open', await call(sess(), 'POST', '/auth/signup', { email: `wo${uniq}x@t.io`, password: 'Passw0rd!', fname: 'T', lname: 'W', user_type: 'workshop_owner', workshop: { wname: 'W', street: 's', city: 'c', governorate: 'g', open_time: '18:00', close_time: '09:00' } }));
const nwo = sess();
is('signup WO ok', await call(nwo, 'POST', '/auth/signup', { email: `wo${uniq}@t.io`, password: 'Passw0rd!', fname: 'New', lname: 'Shop', user_type: 'workshop_owner', workshop: { wname: `Shop ${uniq}`, street: 's', city: 'Cairo', governorate: 'Cairo', open_time: '08:00', close_time: '20:00', working_days: 'Sat-Thu' } }), 201);
is('me after signup', await call(nb, 'GET', '/auth/me'), 200);
is4('change pw wrong current', await call(nb, 'POST', '/auth/change-password', { current_password: 'wrong', new_password: 'NewPassw0rd' }));
is4('change pw too short', await call(nb, 'POST', '/auth/change-password', { current_password: 'Passw0rd!', new_password: '1' }));
is('change pw ok', await call(nb, 'POST', '/auth/change-password', { current_password: 'Passw0rd!', new_password: 'NewPassw0rd' }), 204);
is('login with new pw', await call(sess(), 'POST', '/auth/login', { email: `b${uniq}@t.io`, password: 'NewPassw0rd' }), 200);
is4('profile empty fname', await call(nb, 'PUT', '/auth/profile', { fname: '', lname: 'x' }));
is('profile ok', await call(nb, 'PUT', '/auth/profile', { fname: 'Tess', lname: 'Buyer', phone_number: '' }), 204);
is('logout', await call(nb, 'POST', '/auth/logout'), 204);
is('me after logout', await call(nb, 'GET', '/auth/me'), 401);
is('anon to buyer route', await call(anon, 'GET', '/buyer/orders'), 401);

const admin = await login('admin@souqly.local', 'Admin@123');
const buyer = await login('ahmed.mohamed@souqly.demo');
const bo = await login('omar.hassan@souqly.demo');
const wo = await login('mahmoud.fathy@souqly.demo');

is('buyer -> admin 403', await call(buyer, 'GET', '/admin/users'), 403);
is('bo -> wo 403', await call(bo, 'GET', '/wo/workshops'), 403);
is('wo -> buyer 403', await call(wo, 'GET', '/buyer/orders'), 403);

// ---------------- Admin ----------------
is4('create admin dup email', await call(admin, 'POST', '/admin/admins', { email: 'admin@souqly.local', password: 'Passw0rd!', fname: 'a', lname: 'b' }));
is4('create admin weak pw', await call(admin, 'POST', '/admin/admins', { email: `a${uniq}@t.io`, password: '1', fname: 'a', lname: 'b' }));
is('create admin ok', await call(admin, 'POST', '/admin/admins', { email: `a${uniq}@t.io`, password: 'Passw0rd!', fname: 'New', lname: 'Admin' }), 201);
is('new admin can log in', await call(sess(), 'POST', '/auth/login', { email: `a${uniq}@t.io`, password: 'Passw0rd!' }), 200);
const users = await call(admin, 'GET', '/admin/users?q=');
is('admin users', users, 200);
const victim = users.body.find((u) => u.email === `b${uniq}@t.io`);
const adminSelf = users.body.find((u) => u.email === 'admin@souqly.local');
is4('suspend past date', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'suspended', suspended_until: iso(Date.now() - 864e5) }));
is4('suspend no date', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'suspended' }));
is4('bad status', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'frozen' }));
is4('admin bans self', await call(admin, 'PATCH', `/admin/users/${adminSelf.user_id}/status`, { account_status: 'banned' }));
is4('status missing user', await call(admin, 'PATCH', `/admin/users/999999/status`, { account_status: 'banned' }));
is('ban user', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'banned' }), 204);
is4('banned cannot login', await call(sess(), 'POST', '/auth/login', { email: `b${uniq}@t.io`, password: 'NewPassw0rd' }));
is('suspend user', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'suspended', suspended_until: iso(Date.now() + 3 * 864e5) }), 204);
is4('suspended cannot login', await call(sess(), 'POST', '/auth/login', { email: `b${uniq}@t.io`, password: 'NewPassw0rd' }));
is('reactivate user', await call(admin, 'PATCH', `/admin/users/${victim.user_id}/status`, { account_status: 'active' }), 204);
is('reactivated login', await call(sess(), 'POST', '/auth/login', { email: `b${uniq}@t.io`, password: 'NewPassw0rd' }), 200);

const comps = (await call(admin, 'GET', '/admin/complaints')).body;
const open = comps.filter((c) => c.status === 'open');
ok('has open complaints', open.length >= 2, open.length);
if (open.length >= 2) {
  is4('complaint bad status', await call(admin, 'PATCH', `/admin/complaints/${open[0].complaint_id}`, { status: 'open' }));
  is4('dismiss with suspension', await call(admin, 'PATCH', `/admin/complaints/${open[0].complaint_id}`, { status: 'dismissed', suspend_until: iso(Date.now() + 864e5) }));
  is4('resolve with past suspension', await call(admin, 'PATCH', `/admin/complaints/${open[0].complaint_id}`, { status: 'resolved', suspend_until: iso(Date.now() - 864e5) }));
  is('resolve empty fields', await call(admin, 'PATCH', `/admin/complaints/${open[0].complaint_id}`, { status: 'resolved' }), 204);
  is4('re-decide closed complaint', await call(admin, 'PATCH', `/admin/complaints/${open[0].complaint_id}`, { status: 'dismissed' }));
  is('resolve + suspend', await call(admin, 'PATCH', `/admin/complaints/${open[1].complaint_id}`, { status: 'resolved', action_taken: 'Warned', resolution_note: 'n', suspend_until: iso(Date.now() + 2 * 864e5) }), 204);
  const after = (await call(admin, 'GET', '/admin/complaints')).body.find((c) => c.complaint_id === open[1].complaint_id);
  ok('suspension applied', after.business_owner_status === 'suspended', after);
}
is4('decide missing complaint', await call(admin, 'PATCH', `/admin/complaints/999999`, { status: 'dismissed' }));
const aprods = (await call(admin, 'GET', '/admin/products')).body;
is('admin unlist product', await call(admin, 'PATCH', `/admin/products/${aprods[0].pid}`, { is_listed: false }), 204);
is4('admin product bad body', await call(admin, 'PATCH', `/admin/products/${aprods[0].pid}`, { is_listed: 'no' }));
is('admin relist product', await call(admin, 'PATCH', `/admin/products/${aprods[0].pid}`, { is_listed: true }), 204);
const aeq = (await call(admin, 'GET', '/admin/equipment')).body;
is4('admin equipment bad status', await call(admin, 'PATCH', `/admin/equipment/${aeq[0].eid}`, { status: 'gone' }));

// ---------------- Reports ----------------
const reps = ['users-by-role', 'orders', 'product-prices', 'bookings', 'equipment-prices', 'ratings', 'utilisation', 'complaints', 'offers', 'top-storefronts', 'equipment-performance', 'business-owner-trust', 'monthly-sales'];
for (const r of reps) { const x = await call(admin, 'GET', `/reports/${r}`); ok(`report ${r}`, x.status === 200 && Array.isArray(x.body) && x.body.length > 0, { s: x.status, b: x.body }); }
for (const r of ['top-storefronts', 'monthly-sales', 'top-products']) is(`bo report ${r}`, await call(bo, 'GET', `/reports/${r}`), 200);
for (const r of ['utilisation', 'equipment-performance']) is(`wo report ${r}`, await call(wo, 'GET', `/reports/${r}`), 200);
is('buyer report 403', await call(buyer, 'GET', '/reports/orders'), 403);
is('bo admin-only report 403', await call(bo, 'GET', '/reports/users-by-role'), 403);
is4('unknown report', await call(admin, 'GET', '/reports/nope'));

// ---------------- Catalog ----------------
const brands = (await call(anon, 'GET', '/catalog/brands')).body;
ok('brands list', brands.length > 0, brands);
is('brand search', await call(anon, 'GET', '/catalog/brands?q=%27%3B--'), 200);
const brand = (await call(anon, 'GET', `/catalog/brands/${brands[0].store_id}`)).body;
is4('brand missing', await call(anon, 'GET', '/catalog/brands/999999'));
is4('brand bad id', await call(anon, 'GET', '/catalog/brands/abc'));
is('equipment explorer', await call(anon, 'GET', '/catalog/equipment?city=Cairo&max_price=500'), 200);
is4('equipment bad filter', await call(anon, 'GET', '/catalog/equipment?max_price=abc'));

// ---------------- Buyer ----------------
const prod = brand.products.find((p) => p.stock_qty > 2);
is4('order empty', await call(buyer, 'POST', '/buyer/orders', { items: [], method: 'cash' }));
is4('order qty 0', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: 0 }], method: 'cash' }));
is4('order qty negative', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: -3 }], method: 'cash' }));
is4('order over stock', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: prod.stock_qty + 1 }], method: 'cash' }));
is4('order bad method', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: 1 }], method: 'bitcoin' }));
is4('order missing product', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: 999999, qty: 1 }], method: 'cash' }));
is4('order duplicate pid', await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: 1 }, { pid: prod.pid, qty: 1 }], method: 'cash' }));
const o1 = await call(buyer, 'POST', '/buyer/orders', { items: [{ pid: prod.pid, qty: 2 }], method: 'card' });
is('order ok', o1, 201);
const brandAfter = (await call(anon, 'GET', `/catalog/brands/${brands[0].store_id}`)).body.products.find((p) => p.pid === prod.pid);
ok('stock decremented', brandAfter.stock_qty === prod.stock_qty - 2, { before: prod.stock_qty, after: brandAfter.stock_qty });
const od = await call(buyer, 'GET', `/buyer/orders/${o1.body.order_id}`);
is('order detail', od, 200);
is('other buyer cannot see order', await call(await login('mariam.khaled@souqly.demo'), 'GET', `/buyer/orders/${o1.body.order_id}`), 404);
is4('review undelivered order', await call(buyer, 'POST', `/buyer/orders/${o1.body.order_id}/review`, { rating: 5 }));
is('cancel order', await call(buyer, 'POST', `/buyer/orders/${o1.body.order_id}/cancel`), 204);
const restored = (await call(anon, 'GET', `/catalog/brands/${brands[0].store_id}`)).body.products.find((p) => p.pid === prod.pid);
ok('stock restored', restored.stock_qty === prod.stock_qty, restored);
is4('cancel twice', await call(buyer, 'POST', `/buyer/orders/${o1.body.order_id}/cancel`));
const hana = await login('hana.mostafa@souqly.demo');
const hOrders = (await call(hana, 'GET', '/buyer/orders')).body;
const delivered = hOrders.find((o) => o.status === 'delivered' && !o.rated);
if (delivered) {
  is('other buyer reviews my order', await call(buyer, 'POST', `/buyer/orders/${delivered.order_id}/review`, { rating: 1 }), 404);
  is('review delivered order', await call(hana, 'POST', `/buyer/orders/${delivered.order_id}/review`, { rating: 5, comment: 'great' }), 201);
  is('review order twice', await call(hana, 'POST', `/buyer/orders/${delivered.order_id}/review`, { rating: 5 }), 409);
  is('other buyer edits my review', await call(buyer, 'PUT', `/buyer/orders/${delivered.order_id}/review`, { rating: 1 }), 404);
  is('edit order review', await call(hana, 'PUT', `/buyer/orders/${delivered.order_id}/review`, { rating: 3, comment: 'ok' }), 204);
  ok('order review edited', (await call(hana, 'GET', `/buyer/orders/${delivered.order_id}`)).body.review?.rating === 3);
  is('delete order review', await call(hana, 'DELETE', `/buyer/orders/${delivered.order_id}/review`), 204);
  ok('order review gone', (await call(hana, 'GET', `/buyer/orders/${delivered.order_id}`)).body.review === null);
} else ok('a buyer has an unrated delivered order', false, hOrders.map((o) => [o.status, o.rated]));
is4('buyer profile empty street', await call(buyer, 'PUT', '/buyer/profile', { street: '', city: 'c', governorate: 'g' }));
is('buyer profile ok', await call(buyer, 'PUT', '/buyer/profile', { street: '5 Tahrir', city: 'Cairo', governorate: 'Cairo' }), 204);

// ---------------- BO storefront & orders ----------------
const sfs = (await call(bo, 'GET', '/bo/storefronts')).body;
const sf = sfs[0];
is4('storefront dup brand', await call(bo, 'POST', '/bo/storefronts', { brand_name: brands.find((b) => b.store_id !== sf.store_id).brand_name }));
is4('storefront empty name', await call(bo, 'POST', '/bo/storefronts', { brand_name: '  ' }));
const nsf = await call(bo, 'POST', '/bo/storefronts', { brand_name: `Test Brand ${uniq}` });
is('storefront create', nsf, 201);
is('storefront edit', await call(bo, 'PUT', `/bo/storefronts/${nsf.body.store_id}`, { brand_name: `Test Brand ${uniq}!`, description: 'd' }), 204);
is4('product price 0', await call(bo, 'PUT', '/bo/products', { store_id: nsf.body.store_id, pname: 'P', price: 0, stock_qty: 1 }));
is4('product negative stock', await call(bo, 'PUT', '/bo/products', { store_id: nsf.body.store_id, pname: 'P', price: 5, stock_qty: -1 }));
is4('product weight 0', await call(bo, 'PUT', '/bo/products', { store_id: nsf.body.store_id, pname: 'P', price: 5, stock_qty: 1, weight: 0 }));
is4('product in others store', await call(bo, 'PUT', '/bo/products', { store_id: brands.find((b) => !sfs.some((s) => s.store_id === b.store_id)).store_id, pname: 'P', price: 5, stock_qty: 1 }));
const np = await call(bo, 'PUT', '/bo/products', { store_id: nsf.body.store_id, pname: 'Mug', price: 50, stock_qty: 5 });
ok('product add (no type)', np.status === 200 || np.status === 201, np);
is4('product dup name', await call(bo, 'PUT', '/bo/products', { store_id: nsf.body.store_id, pname: 'Mug', price: 5, stock_qty: 1 }));
ok('product edit', [200, 201].includes((await call(bo, 'PUT', '/bo/products', { pid: np.body.pid, store_id: nsf.body.store_id, pname: 'Mug XL', type: 'Mugs', price: 60, stock_qty: 3, weight: 0.4 })).status));
is('product unlist', await call(bo, 'PATCH', `/bo/products/${np.body.pid}`, { is_listed: false }), 204);
is('storefront delete (no orders)', await call(bo, 'DELETE', `/bo/storefronts/${nsf.body.store_id}`), 204);
const myOrders = (await call(bo, 'GET', '/bo/orders')).body;
const pend = myOrders.find((o) => o.status === 'pending' || o.status === 'paid');
if (pend) {
  is4('deliver before ship', await call(bo, 'PATCH', `/bo/orders/${pend.order_id}/status`, { status: 'delivered' }));
  is('ship', await call(bo, 'PATCH', `/bo/orders/${pend.order_id}/status`, { status: 'shipped' }), 204);
  is4('ship twice', await call(bo, 'PATCH', `/bo/orders/${pend.order_id}/status`, { status: 'shipped' }));
  is('deliver', await call(bo, 'PATCH', `/bo/orders/${pend.order_id}/status`, { status: 'delivered' }), 204);
} else ok('bo has a pending order to test', false, myOrders.map((o) => o.status));
is4('bo order bad status', await call(bo, 'PATCH', `/bo/orders/${myOrders[0].order_id}/status`, { status: 'cancelled' }));

// ---------------- WO supply ----------------
const ws = (await call(wo, 'GET', '/wo/workshops')).body;
is4('workshop close<open', await call(wo, 'POST', '/wo/workshops', { wname: 'X', street: 's', city: 'c', governorate: 'g', open_time: '18:00', close_time: '08:00', working_days: 'Sun' }));
is4('workshop missing city', await call(wo, 'POST', '/wo/workshops', { wname: 'X', street: 's', governorate: 'g' }));
const nw = await call(wo, 'POST', '/wo/workshops', { wname: `WS ${uniq}`, street: 's', city: 'Alexandria', governorate: 'Alexandria', open_time: '08:00', close_time: '18:00', working_days: 'Sun-Thu' });
is('workshop create', nw, 201);
is('workshop edit', await call(wo, 'PUT', `/wo/workshops/${nw.body.workshop_id}`, { wname: `WS ${uniq} 2`, street: 's', city: 'Alexandria', governorate: 'Alexandria', open_time: '07:00', close_time: '19:00', working_days: 'Sat-Thu' }), 204);
const types = (await call(anon, 'GET', '/catalog/equipment-types')).body;
const caps = (await call(anon, 'GET', '/catalog/capabilities')).body;
const eqBody = { workshop_id: nw.body.workshop_id, type_id: types[0].type_id, model: `M-${uniq}`, condition: 'new', renting_price_per_hour: 100, minimum_time_slot: 60, operational_status: 'operational' };
is4('equipment price 0', await call(wo, 'POST', '/wo/equipment', { ...eqBody, renting_price_per_hour: 0 }));
is4('equipment bad condition', await call(wo, 'POST', '/wo/equipment', { ...eqBody, condition: 'broken' }));
is4('equipment others workshop', await call(wo, 'POST', '/wo/equipment', { ...eqBody, workshop_id: 999999 }));
is4('equipment slot 0', await call(wo, 'POST', '/wo/equipment', { ...eqBody, minimum_time_slot: 0 }));
const ne = await call(wo, 'POST', '/wo/equipment', eqBody);
is('equipment create', ne, 201);
const eid = ne.body.eid;
is('equipment edit', await call(wo, 'PUT', `/wo/equipment/${eid}`, { ...eqBody, renting_price_per_hour: 120, description: 'x' }), 204);
is4('capability 0 units', await call(wo, 'PUT', `/wo/equipment/${eid}/capabilities/${caps[0].capability_id}`, { units_per_hour: 0 }));
is('capability add', await call(wo, 'PUT', `/wo/equipment/${eid}/capabilities/${caps[0].capability_id}`, { units_per_hour: 10 }), 204);
is('capability edit', await call(wo, 'PUT', `/wo/equipment/${eid}/capabilities/${caps[0].capability_id}`, { units_per_hour: 20 }), 204);
is('capability add 2', await call(wo, 'PUT', `/wo/equipment/${eid}/capabilities/${caps[1].capability_id}`, { units_per_hour: 5 }), 204);
is('capability remove', await call(wo, 'DELETE', `/wo/equipment/${eid}/capabilities/${caps[1].capability_id}`), 204);
const d1 = Date.now() + 2 * 864e5, d2 = Date.now() + 4 * 864e5;
is4('slots end<start', await call(wo, 'POST', `/wo/equipment/${eid}/slots`, { from_date: dayStr(d1), to_date: dayStr(d2), start_time: '17:00', end_time: '09:00' }));
is4('slots to<from', await call(wo, 'POST', `/wo/equipment/${eid}/slots`, { from_date: dayStr(d2), to_date: dayStr(d1), start_time: '09:00', end_time: '17:00' }));
ok('slots in past create none', (await call(wo, 'POST', `/wo/equipment/${eid}/slots`, { from_date: dayStr(Date.now() - 5 * 864e5), to_date: dayStr(Date.now() - 4 * 864e5), start_time: '09:00', end_time: '17:00' })).body.created === 0);
const sl = await call(wo, 'POST', `/wo/equipment/${eid}/slots`, { from_date: dayStr(d1), to_date: dayStr(d2), start_time: '09:00', end_time: '17:00' });
is('slots publish', sl, 201);
const sl2 = await call(wo, 'POST', `/wo/equipment/${eid}/slots`, { from_date: dayStr(d1), to_date: dayStr(d2), start_time: '09:00', end_time: '17:00' });
ok('slots republish skips existing', sl2.body?.created === 0, sl2);
let slots = (await call(wo, 'GET', `/wo/equipment/${eid}/slots`)).body;
ok('slots listed', slots.length >= 16, slots.length);
const delSlot = slots[slots.length - 1];
is('slot delete', await call(wo, 'DELETE', `/wo/slots/${delSlot.slot_id}`), 204);

// ---------------- Booking flow ----------------
const pub = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
ok('equipment public detail has slots', pub.slots?.length > 0, pub);
const s0 = new Date(pub.slots[0].start_time), s2 = new Date(pub.slots[1].end_time);
is4('book end<start', await call(bo, 'POST', '/bo/bookings', { eid, start_time: iso(s2), end_time: iso(s0), method: 'cash' }));
is4('book uncovered window', await call(bo, 'POST', '/bo/bookings', { eid, start_time: iso(s0.getTime() - 864e5), end_time: iso(s0), method: 'cash' }));
is4('book partial slot', await call(bo, 'POST', '/bo/bookings', { eid, start_time: iso(s0.getTime() + 15 * 6e4), end_time: iso(s2), method: 'cash' }));
const bk = await call(bo, 'POST', '/bo/bookings', { eid, start_time: iso(s0), end_time: iso(s2), method: 'card' });
is('book ok', bk, 201);
is4('double book', await call(bo, 'POST', '/bo/bookings', { eid, start_time: iso(s0), end_time: iso(s2), method: 'cash' }));
const bid = bk.body.booking_id;
is4('complete pending booking', await call(wo, 'POST', `/wo/bookings/${bid}/complete`));
is4('respond bad decision', await call(wo, 'POST', `/wo/bookings/${bid}/respond`, { decision: 'maybe' }));
is('other wo cannot respond', (await call(await login('hoda.mansour@souqly.demo'), 'POST', `/wo/bookings/${bid}/respond`, { decision: 'accepted' })).status >= 400 ? { status: 1 } : { status: 0 }, 1);
is('accept booking', await call(wo, 'POST', `/wo/bookings/${bid}/respond`, { decision: 'accepted' }), 204);
is4('respond twice', await call(wo, 'POST', `/wo/bookings/${bid}/respond`, { decision: 'rejected' }));
is4('delete booked slot', await call(wo, 'DELETE', `/wo/slots/${(await call(wo, 'GET', `/wo/equipment/${eid}/slots`)).body.find((x) => x.status === 'booked').slot_id}`));
is4('delete equipment w/ accepted booking', await call(wo, 'DELETE', `/wo/equipment/${eid}`));
is4('review before complete', await call(wo, 'POST', `/wo/bookings/${bid}/review`, { rating: 4 }));
is4('complaint before complete', await call(wo, 'POST', `/wo/bookings/${bid}/complaint`, { type: 'damage', description: 'x' }));
is('complete booking', await call(wo, 'POST', `/wo/bookings/${bid}/complete`), 204);
is4('cancel completed booking', await call(bo, 'POST', `/bo/bookings/${bid}/cancel`));
is4('wo review rating 6', await call(wo, 'POST', `/wo/bookings/${bid}/review`, { rating: 6 }));
is4('wo review rating 0', await call(wo, 'POST', `/wo/bookings/${bid}/review`, { rating: 0 }));
is('wo review', await call(wo, 'POST', `/wo/bookings/${bid}/review`, { rating: 4, comment: 'ok' }), 201);
is('wo review twice', await call(wo, 'POST', `/wo/bookings/${bid}/review`, { rating: 4 }), 409);
is4('complaint empty desc', await call(wo, 'POST', `/wo/bookings/${bid}/complaint`, { type: 'damage', description: ' ' }));
is('complaint file', await call(wo, 'POST', `/wo/bookings/${bid}/complaint`, { type: 'damage', description: 'Scratched the bed' }), 201);
is('complaint twice', await call(wo, 'POST', `/wo/bookings/${bid}/complaint`, { type: 'damage', description: 'again' }), 409);
is('bo review equipment', await call(bo, 'POST', `/bo/bookings/${bid}/review`, { rating: 5 }), 201);
is('bo review twice', await call(bo, 'POST', `/bo/bookings/${bid}/review`, { rating: 5 }), 409);

// cancel + reject paths
const pub2 = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
const bk2 = await call(bo, 'POST', '/bo/bookings', { eid, start_time: pub2.slots[0].start_time, end_time: pub2.slots[0].end_time, method: 'cash' });
is('book 2', bk2, 201);
is('bo cancel booking', await call(bo, 'POST', `/bo/bookings/${bk2.body.booking_id}/cancel`), 204);
is4('bo cancel twice', await call(bo, 'POST', `/bo/bookings/${bk2.body.booking_id}/cancel`));
const pub3 = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
ok('cancel freed slot', pub3.slots.some((x) => x.start_time === pub2.slots[0].start_time), pub3.slots.slice(0, 2));
const bk3 = await call(bo, 'POST', '/bo/bookings', { eid, start_time: pub3.slots[0].start_time, end_time: pub3.slots[0].end_time, method: 'cash' });
is('book 3', bk3, 201);
is('reject booking', await call(wo, 'POST', `/wo/bookings/${bk3.body.booking_id}/respond`, { decision: 'rejected' }), 204);
const pub4 = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
ok('reject freed slot', pub4.slots.some((x) => x.start_time === pub3.slots[0].start_time), null);

// ---------------- Requests & offers ----------------
const rs = iso(pub4.slots[0].start_time), re = pub4.slots[1].end_time;
is4('request end<start', await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', type_id: types[0].type_id, desired_start: re, desired_end: rs }));
is4('request in past', await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', type_id: types[0].type_id, desired_start: iso(Date.now() - 2 * 864e5), desired_end: iso(Date.now() - 864e5) }));
is4('request equipment no type', await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', desired_start: rs, desired_end: re }));
is4('request production no qty', await call(bo, 'POST', '/bo/requests', { request_purpose: 'production', capability_id: caps[0].capability_id, desired_start: rs, desired_end: re }));
is4('request bad purpose', await call(bo, 'POST', '/bo/requests', { request_purpose: 'other', desired_start: rs, desired_end: re }));
is4('request budget 0', await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', type_id: types[0].type_id, max_budget_per_hour: 0, desired_start: rs, desired_end: re }));
const rq = await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', type_id: types[0].type_id, max_budget_per_hour: 200, desired_start: rs, desired_end: re });
is('request create', rq, 201);
const rqp = await call(bo, 'POST', '/bo/requests', { request_purpose: 'production', capability_id: caps[0].capability_id, quantity: 100, unit: 'pcs', desired_start: rs, desired_end: re });
is('production request create', rqp, 201);
const rec = await call(bo, 'GET', `/bo/recommendations?capability_id=${caps[0].capability_id}&quantity=100&desired_start=${encodeURIComponent(rs)}&desired_end=${encodeURIComponent(re)}`);
ok('recommendations include new machine', rec.status === 200 && rec.body.some((r) => r.eid === eid), rec);
is4('recommendations missing qty', await call(bo, 'GET', `/bo/recommendations?capability_id=${caps[0].capability_id}&desired_start=${encodeURIComponent(rs)}&desired_end=${encodeURIComponent(re)}`));
const woReqs = (await call(wo, 'GET', '/wo/requests')).body;
ok('wo sees request', woReqs.some((r) => r.request_id === rq.body.request_id), woReqs.length);
is4('offer end<start', await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid, proposed_start: re, proposed_end: rs, proposed_price_per_hour: 150 }));
is4('offer price 0', await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid, proposed_start: rs, proposed_end: re, proposed_price_per_hour: 0 }));
is4('offer others machine', await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid: aeq.find((e) => e.eid !== eid && e.owner_name !== 'Mahmoud Fathy')?.eid, proposed_start: rs, proposed_end: re, proposed_price_per_hour: 150 }));
const of = await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid, proposed_start: rs, proposed_end: re, proposed_price_per_hour: 150, message: 'hi' });
is('offer create', of, 201);
is4('offer duplicate', await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid, proposed_start: rs, proposed_end: re, proposed_price_per_hour: 140 }));
const offers = (await call(bo, 'GET', `/bo/requests/${rq.body.request_id}/offers`)).body;
ok('bo sees offer', offers.some((o) => o.offer_id === of.body.offer_id), offers);
is4('accept bad method', await call(bo, 'POST', `/bo/offers/${of.body.offer_id}/accept`, { method: 'gold' }));
const acc = await call(bo, 'POST', `/bo/offers/${of.body.offer_id}/accept`, { method: 'card' });
is('accept offer', acc, 200);
is4('accept twice', await call(bo, 'POST', `/bo/offers/${of.body.offer_id}/accept`, { method: 'card' }));
is4('withdraw accepted offer', await call(wo, 'POST', `/wo/offers/${of.body.offer_id}/withdraw`));
const myReqs = (await call(bo, 'GET', '/bo/requests')).body;
ok('request fulfilled', myReqs.find((r) => r.request_id === rq.body.request_id)?.status === 'fulfilled', myReqs.find((r) => r.request_id === rq.body.request_id));
is4('close fulfilled request', await call(bo, 'POST', `/bo/requests/${rq.body.request_id}/close`));
is4('offer on fulfilled request', await call(wo, 'POST', '/wo/offers', { request_id: rq.body.request_id, eid, proposed_start: rs, proposed_end: re, proposed_price_per_hour: 150 }));
// withdraw + reject + close path on production request
const pub5 = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
const of2 = await call(wo, 'POST', '/wo/offers', { request_id: rqp.body.request_id, eid, proposed_start: pub5.slots[0].start_time, proposed_end: pub5.slots[0].end_time, proposed_price_per_hour: 90 });
is('offer on production', of2, 201);
is('withdraw offer', await call(wo, 'POST', `/wo/offers/${of2.body.offer_id}/withdraw`), 204);
is4('withdraw twice', await call(wo, 'POST', `/wo/offers/${of2.body.offer_id}/withdraw`));
const of3 = await call(wo, 'POST', '/wo/offers', { request_id: rqp.body.request_id, eid, proposed_start: pub5.slots[0].start_time, proposed_end: pub5.slots[0].end_time, proposed_price_per_hour: 95 });
ok('re-offer after withdraw', of3.status === 201, of3);
if (of3.status === 201) {
  is('reject offer', await call(bo, 'POST', `/bo/offers/${of3.body.offer_id}/reject`), 204);
  is4('accept rejected offer', await call(bo, 'POST', `/bo/offers/${of3.body.offer_id}/accept`, { method: 'cash' }));
}
is('close request', await call(bo, 'POST', `/bo/requests/${rqp.body.request_id}/close`), 204);
is4('close twice', await call(bo, 'POST', `/bo/requests/${rqp.body.request_id}/close`));

// ---------------- Workshop/equipment delete ----------------
is4('delete last workshop', await call(nwo, 'DELETE', `/wo/workshops/${(await call(nwo, 'GET', '/wo/workshops')).body[0].workshop_id}`));
const ne2 = await call(wo, 'POST', '/wo/equipment', { ...eqBody, model: `Tmp-${uniq}` });
is('equipment delete (soft)', await call(wo, 'DELETE', `/wo/equipment/${ne2.body.eid}`), 204);
is4('workshop with bookings delete', await call(wo, 'DELETE', `/wo/workshops/${nw.body.workshop_id}`));


// ---------------- Admin reference data ----------------
is('bo cannot manage types', await call(bo, 'POST', '/admin/equipment-types', { type_name: 'X' }), 403);
is4('type empty name', await call(admin, 'POST', '/admin/equipment-types', { type_name: ' ' }));
is('type dup name', await call(admin, 'POST', '/admin/equipment-types', { type_name: types[0].type_name }), 409);
const nt = await call(admin, 'POST', '/admin/equipment-types', { type_name: `Type ${uniq}`, default_image_url: null });
is('type create', nt, 201);
ok('new type in catalog', (await call(anon, 'GET', '/catalog/equipment-types')).body.some((t) => t.type_id === nt.body.type_id));
is('type rename', await call(admin, 'PUT', `/admin/equipment-types/${nt.body.type_id}`, { type_name: `Type ${uniq} 2` }), 204);
is('type rename to dup', await call(admin, 'PUT', `/admin/equipment-types/${nt.body.type_id}`, { type_name: types[1].type_name }), 409);
is4('delete type in use', await call(admin, 'DELETE', `/admin/equipment-types/${types[0].type_id}`));
is('delete unused type', await call(admin, 'DELETE', `/admin/equipment-types/${nt.body.type_id}`), 204);
is('delete missing type', await call(admin, 'DELETE', `/admin/equipment-types/${nt.body.type_id}`), 404);
const ac = (await call(admin, 'GET', '/admin/capabilities')).body;
ok('admin caps list has usage', ac.length > 0 && 'uses' in ac[0], ac[0]);
is4('cap missing material', await call(admin, 'POST', '/admin/capabilities', { operation: 'Cut' }));
is('cap dup', await call(admin, 'POST', '/admin/capabilities', { operation: caps[0].operation, material: caps[0].material }), 409);
const nc = await call(admin, 'POST', '/admin/capabilities', { operation: 'Folding', material: `Paper ${uniq}` });
is('cap create', nc, 201);
is('cap edit', await call(admin, 'PUT', `/admin/capabilities/${nc.body.capability_id}`, { operation: 'Folding', material: `Card ${uniq}` }), 204);
is4('delete cap in use', await call(admin, 'DELETE', `/admin/capabilities/${caps[0].capability_id}`));
is('delete unused cap', await call(admin, 'DELETE', `/admin/capabilities/${nc.body.capability_id}`), 204);

// ---------------- Edit requests, offers, reviews ----------------
const pubE = (await call(anon, 'GET', `/catalog/equipment/${eid}`)).body;
const es = pubE.slots[0].start_time, ee = pubE.slots[1].end_time;
const er = await call(bo, 'POST', '/bo/requests', { request_purpose: 'equipment', type_id: types[0].type_id, desired_start: es, desired_end: ee });
is('edit-test request', er, 201);
is('edit request', await call(bo, 'PUT', `/bo/requests/${er.body.request_id}`, { request_purpose: 'equipment', type_id: types[0].type_id, equipment_name: 'Any', max_budget_per_hour: 300, description: 'd', desired_start: es, desired_end: ee }), 204);
ok('request edited', (await call(bo, 'GET', '/bo/requests')).body.find((r) => r.request_id === er.body.request_id)?.equipment_name === 'Any');
is4('edit request bad dates', await call(bo, 'PUT', `/bo/requests/${er.body.request_id}`, { request_purpose: 'equipment', type_id: types[0].type_id, desired_start: ee, desired_end: es }));
is4('edit request drop type', await call(bo, 'PUT', `/bo/requests/${er.body.request_id}`, { request_purpose: 'equipment', desired_start: es, desired_end: ee }));
is('other bo cannot edit', await call(await login('yasmin.adel@souqly.demo'), 'PUT', `/bo/requests/${er.body.request_id}`, { request_purpose: 'equipment', type_id: types[0].type_id, desired_start: es, desired_end: ee }), 404);
is('edit closed request', await call(bo, 'PUT', `/bo/requests/${rqp.body.request_id}`, { request_purpose: 'production', capability_id: caps[0].capability_id, quantity: 5, desired_start: es, desired_end: ee }), 404);
const eo = await call(wo, 'POST', '/wo/offers', { request_id: er.body.request_id, eid, proposed_start: es, proposed_end: ee, proposed_price_per_hour: 200 });
is('edit-test offer', eo, 201);
is('edit offer', await call(wo, 'PUT', `/wo/offers/${eo.body.offer_id}`, { proposed_start: es, proposed_end: pubE.slots[0].end_time, proposed_price_per_hour: 180, message: 'cheaper' }), 204);
const eoRow = (await call(wo, 'GET', '/wo/offers')).body.find((o) => o.offer_id === eo.body.offer_id);
ok('offer edited', Number(eoRow.proposed_price_per_hour) === 180 && eoRow.message === 'cheaper', eoRow);
is4('edit offer unpublished window', await call(wo, 'PUT', `/wo/offers/${eo.body.offer_id}`, { proposed_start: iso(Date.now() + 30 * 864e5), proposed_end: iso(Date.now() + 30 * 864e5 + 36e5), proposed_price_per_hour: 180 }));
is4('edit offer price 0', await call(wo, 'PUT', `/wo/offers/${eo.body.offer_id}`, { proposed_start: es, proposed_end: ee, proposed_price_per_hour: 0 }));
is('other wo cannot edit offer', await call(await login('hoda.mansour@souqly.demo'), 'PUT', `/wo/offers/${eo.body.offer_id}`, { proposed_start: es, proposed_end: ee, proposed_price_per_hour: 100 }), 404);
is('edit accepted offer', await call(wo, 'PUT', `/wo/offers/${of.body.offer_id}`, { proposed_start: rs, proposed_end: re, proposed_price_per_hour: 100 }), 404);
is('edit wo review', await call(wo, 'PUT', `/wo/bookings/${bid}/review`, { rating: 2, comment: 'changed' }), 204);
ok('wo review edited', (await call(wo, 'GET', '/wo/bookings')).body.find((x) => x.booking_id === bid)?.my_rating === 2);
is4('edit review rating 9', await call(wo, 'PUT', `/wo/bookings/${bid}/review`, { rating: 9 }));
is('edit bo review', await call(bo, 'PUT', `/bo/bookings/${bid}/review`, { rating: 3 }), 204);
is('delete bo review', await call(bo, 'DELETE', `/bo/bookings/${bid}/review`), 204);
is('delete bo review twice', await call(bo, 'DELETE', `/bo/bookings/${bid}/review`), 404);
is('re-rate after delete', await call(bo, 'POST', `/bo/bookings/${bid}/review`, { rating: 4 }), 201);
is('edit review not mine', await call(buyer, 'PUT', `/buyer/orders/999999/review`, { rating: 3 }), 404);

// ---------------- Malformed input ----------------
is4('non-json body', await fetch(B + '/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad' }).then((r) => ({ status: r.status })));
is4('array body', await call(bo, 'POST', '/bo/storefronts', []));
is4('bad id param', await call(buyer, 'GET', '/buyer/orders/abc'));
is4('huge id param', await call(buyer, 'GET', '/buyer/orders/99999999999'));

console.log(`PASS ${pass}  FAIL ${fail}`);
for (const f of fails) console.log(' ✗ ' + f);
