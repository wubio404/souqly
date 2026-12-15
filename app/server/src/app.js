import express from 'express';
import cookieParser from 'cookie-parser';
import { router as auth } from './routes/auth.js';
import { router as admin } from './routes/admin.js';
import { router as buyer } from './routes/buyer.js';
import { router as bo } from './routes/bo.js';
import { router as wo } from './routes/wo.js';
import { router as catalog } from './routes/catalog.js';
import { errorHandler } from './middleware/error.js';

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


app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);
