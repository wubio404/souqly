import { Router } from 'express';
import multer from 'multer';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAuth } from '../middleware/auth.js';
import { HttpError } from '../middleware/error.js';

export const uploadsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../uploads');

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    EXT[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'Only JPEG, PNG or WebP images are allowed')),
});

export const router = Router();

router.post('/', requireAuth, upload.single('image'), (req, res) => {
  if (!req.file) throw new HttpError(400, 'No file uploaded');
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});