export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} tidak ditemukan`
  });
};

export const errorHandler = (error, _req, res, _next) => {
  if (error.code === 11000) {
    const duplicatedField = Object.keys(error.keyValue || {})[0] || 'Data';
    return res.status(409).json({
      success: false,
      message: `${duplicatedField} sudah digunakan`
    });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  if (error.name === 'MulterError') {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  });
};
