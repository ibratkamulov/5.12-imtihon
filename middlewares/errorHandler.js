const logger = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.url} - ${err.message}`, { stack: err.stack });

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ success: false, message: messages });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ success: false, message: `${field} allaqachon mavjud` });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Noto\'g\'ri ID format' });
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Server xatosi';
  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
