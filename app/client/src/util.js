import { useEffect, useState } from 'react';
import { api } from './api.js';

export function useLoad(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const load = () => {
    if (path) api.get(path).then(setData).catch((e) => setError(e.message));
  };
  useEffect(load, [path]);
  return [data, load, error];
}

export async function act(fn, then) {
  try {
    await fn();
    if (then) then();
  } catch (e) {
    alert(e.message);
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

export const methods = [['card', 'Card'], ['cash', 'Cash'], ['wallet', 'Wallet']];

export const cart = {
  get: () => JSON.parse(localStorage.getItem('cart') || '[]'),
  set: (items) => localStorage.setItem('cart', JSON.stringify(items)),
  add(product, brand_name, qty) {
    const items = cart.get();
    const found = items.find((i) => i.pid === product.pid);
    if (found) found.qty += qty;
    else items.push({ pid: product.pid, pname: product.pname, price: product.price, stock_qty: product.stock_qty, brand_name, qty });
    cart.set(items);
  },
};
