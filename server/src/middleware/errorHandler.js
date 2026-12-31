function errorHandler(err, req, res, next) {
  console.error('[Campus2Career Error]:', err.stack || err.message || err);

  const statusCode = err.status || err.statusCode || 500;
  const message = statusCode === 500
    ? 'An internal server error occurred. Please try again later.'
    : (err.message || 'Operation failed.');

  res.status(statusCode).json({
    error: message,
    details: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
}

module.exports = errorHandler;
