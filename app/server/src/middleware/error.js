import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const pgStatus = { '23505': 409, '23503': 400, '23514': 400, P0001: 400 };

export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: 'Invalid input', details: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`) });
  }
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (pgStatus[err.code]) {
    const field = err.constraint?.replace(/^[a-z]+_|_key$/g, '').replaceAll('_', ' ') || 'Value';
    const message = err.code === '23505' ? `${field} already exists` : err.message;
    return res.status(pgStatus[err.code]).json({ error: message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}
