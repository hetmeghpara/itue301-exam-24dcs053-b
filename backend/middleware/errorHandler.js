// Central error handler: maps Mongoose errors cleanly without leaking stack traces
const errorHandler = (err, req, res, next) => {
  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join(', '),
    });
  }

  // MongoDB duplicate key error (unique index violation)
  if (err.code === 11000) {
    const pattern = err.keyPattern || {};
    let message = 'Duplicate field value';

    if (pattern.email) {
      message = 'Email already registered';
    } else if (pattern.doctorId || pattern.date || pattern.timeSlot) {
      message = 'Slot already booked';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Invalid MongoDB ObjectId cast
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format',
    });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 ? 'Internal server error' : err.message;

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
