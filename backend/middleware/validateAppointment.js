const mongoose = require('mongoose');
const { ALLOWED_SLOTS, VISIT_TYPES } = require('../utils/constants');

// Validate appointment input BEFORE any database query
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot } = req.body;
  const visitType = req.body.visitType === undefined ? 'in-person' : req.body.visitType;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({ success: false, message: 'Valid doctorId is required' });
  }

  const parsedDate = new Date(date);
  if (!date || Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({ success: false, message: 'Valid date is required' });
  }

  // Normalise appointment date and today's date to midnight UTC
  const normalizedDate = new Date(
    Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
  );
  const now = new Date();
  const todayUtc = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );

  if (normalizedDate < todayUtc) {
    return res.status(400).json({ success: false, message: 'Date cannot be in the past' });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({ success: false, message: 'Invalid or missing timeSlot' });
  }

  if (!VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Invalid visitType' });
  }

  // Write normalised values back onto req.body for the controller
  req.body.date = normalizedDate;
  req.body.visitType = visitType;

  next();
};

module.exports = validateAppointment;
