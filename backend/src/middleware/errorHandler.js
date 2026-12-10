const env = require('../config/env');

function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

function errorHandler(err, req, res, next) {
  // Handle invalid JSON bodies cleanly
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }

  const statusCode = err.statusCode || 500;
  const payload = {
    error: err.isOperational ? err.message : 'Internal server error.',
  };

  if (err.errors) {
    payload.errors = err.errors;
  }

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
    if (env.nodeEnv === 'development') {
      payload.detail = err.message;
    }
  }

  return res.status(statusCode).json(payload);
}

module.exports = { notFoundHandler, errorHandler };
