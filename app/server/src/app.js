import express from 'express';
import cookieParser from 'cookie-parser';
import { router as auth } from './routes/auth.js';
import { router as admin } from './routes/admin.js';
import { router as buyer } from './routes/buyer.js';
import { router as bo } from './routes/bo.js';
import { router as wo } from './routes/wo.js';
import { router as catalog } from './routes/catalog.js';
import { router as reports } from './routes/reports.js';
import { router as reviews } from './routes/reviews.js';
import { errorHandler } from './middleware/error.js';

import { router as uploads, uploadsDir } from './routes/uploads.js';

export const app = express();
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', auth);
app.use('/api/admin', admin);
app.use('/api/buyer', buyer);
app.use('/api/bo', bo);
app.use('/api/wo', wo);
app.use('/api/catalog', catalog);
app.use('/api/reports', reports);
app.use('/api/reviews', reviews);
app.use('/uploads', express.static(uploadsDir));
app.use('/api/uploads', uploads);

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);