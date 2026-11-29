import type { ErrorRequestHandler, RequestHandler } from 'express';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
};

export const errorHandler: ErrorRequestHandler = (error: any, _req, res, _next) => {
  if (error?.name === 'ValidationError') {
    res.status(400).json({ message: error.message });
    return;
  }

  if (error?.name === 'CastError') {
    res.status(400).json({ message: 'Format data atau ID tidak valid' });
    return;
  }

  res.status(error?.statusCode ?? 500).json({
    message: error?.message ?? 'Internal server error'
  });
};
