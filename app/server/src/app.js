import express from 'express';
import cookieParser from 'cookie-parser';
import { router as auth } from './routes/auth.js';
import { router as admin } from './routes/admin.js';
import { errorHandler } from './middleware/error.js';

export const app = express();
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/admin', admin);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);
