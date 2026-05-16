const AppError = require('../utils/AppError');

const errorMiddleware = (err, req, res, next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  // Prisma known request errors (e.g. record not found, unique constraint)
  if (err.code === 'P2002') {
    statusCode = 409;
    message = `A record with that ${err.meta?.target?.join(', ')} already exists.`;
  }

  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token.';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token has expired. Please log in again.';
  }

  // Log unexpected errors in development
  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('💥 UNHANDLED ERROR:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && statusCode === 500 && { stack: err.stack }),
  });
};

module.exports = { errorMiddleware };
