import type { ErrorRequestHandler, RequestHandler } from 'express';

export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} tidak ditemukan`
  });
};

export const errorHandler: ErrorRequestHandler = (error: any, _req, res, _next) => {
  if (error?.code === 11000) {
    const field = Object.keys(error.keyValue ?? {})[0] ?? 'Data';
    res.status(409).json({ success: false, message: `${field} sudah digunakan` });
    return;
  }

  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    res.status(400).json({ success: false, message: error.message });
    return;
  }

  if (error?.name === 'MulterError') {
    res.status(400).json({ success: false, message: error.message });
    return;
  }

  res.status(error?.statusCode ?? 500).json({
    success: false,
    message: error?.message ?? 'Internal server error'
  });
};
