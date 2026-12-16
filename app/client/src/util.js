import { useEffect, useState } from 'react';
import { api } from './api.js';
import { toast } from './toast.js';

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState(null);
  const load = () => {
    if (path) {
      setError('');
      setStatus(null);
      api.get(path)
        .then(setData)
        .catch((e) => {
          setStatus(e.status ?? null);
          setError(e.message);
        });
    }
  };
  useEffect(load, [path]);
  return [data, load, error, status];
}

export async function act(fn, then, successMessage) {
  try {
    await fn();
    if (successMessage) toast.success(successMessage);
    if (then) then();
  } catch (e) {
    toast.error(e.message || 'Action failed');
  }
}

export const money = (n) => (n == null ? '—' : `EGP ${Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
export const when = (d) => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const day = (d) => (d ? new Date(d).toLocaleDateString([], { dateStyle: 'medium' }) : '—');
export const stars = (r) => (r == null ? 'Not rated yet' : `★ ${Number(r).toFixed(1)}`);
export const iso = (local) => (local ? new Date(local).toISOString() : undefined);
export const num = (v) => (v === '' || v == null ? undefined : Number(v));
export const hm = (t) => (t ? t.slice(0, 5) : '');
export const local = (d) => {
  if (!d) return '';
  const x = new Date(d);
  return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export const methods = [
  ['cash', 'Cash on Delivery (COD)'],
  ['card', 'Card'],
  ['wallet', 'Wallet'],
];

export const cart = {
  get: () => JSON.parse(localStorage.getItem('cart') || '[]'),
  set(items) {
    localStorage.setItem('cart', JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('cart:change', { detail: items }));
  },
  clear() {
    localStorage.removeItem('cart');
    window.dispatchEvent(new CustomEvent('cart:change', { detail: [] }));
  },
  add(product, brand_name, qty) {
    const items = cart.get();
    const found = items.find((i) => i.pid === product.pid);
    if (found) {
      found.qty += qty;
      if (!found.image_url && product.image_url) found.image_url = product.image_url;
    } else {
      items.push({
        pid: product.pid,
        pname: product.pname,
        price: product.price,
        stock_qty: product.stock_qty,
        image_url: product.image_url ?? null,
        brand_name,
        qty,
      });
    }
    cart.set(items);
  },
};
