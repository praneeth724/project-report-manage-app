import ApiError from '../utils/ApiError.js';

export function notFound(req, _res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.path} not found`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  // Prisma: unique constraint violation
  if (err.code === 'P2002') {
    return res.status(409).json({ message: 'A record with this value already exists' });
  }
  // Prisma: record not found (e.g. update/delete on missing id)
  if (err.code === 'P2025') {
    return res.status(404).json({ message: 'Resource not found' });
  }
  // Prisma: foreign key constraint (e.g. deleting a project that has reports)
  if (err.code === 'P2003') {
    return res.status(409).json({ message: 'This record is referenced by other data and cannot be deleted' });
  }

  const status = err instanceof ApiError ? err.statusCode : 500;
  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? 'Internal server error' : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
}
