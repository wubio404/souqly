export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    if (details !== undefined) this.details = details;
  }
}

const pgStatus = { '23505': 409, '23503': 400, '23514': 400, '23502': 400, '22P02': 400, '22001': 400, P0001: 400 };

export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed')
  {
    return res.status(400).json({ error: 'Invalid input', details: ['body: Invalid JSON'] });
  }

  if (err instanceof HttpError) 
  {
    return res.status(err.status).json(err.details ? { error: err.message, details: err.details } : { error: err.message });
  }


  if (pgStatus[err.code]) 
  {
    const field = err.constraint?.replace(/^[a-z]+_|_key$/g, '').replaceAll('_', ' ') || 'Value';
    const message = err.code === '23505' ? `${field} already exists` : err.message;
    return res.status(pgStatus[err.code]).json({ error: message });
  }

  if (err.name === 'MulterError') 
  {
    const error = err.code === 'LIMIT_FILE_SIZE' ? 'File is too large (max 5 MB)' : 'Invalid upload';
    return res.status(400).json({ error });
  }

  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
}

