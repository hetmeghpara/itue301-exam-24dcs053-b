const mongoose = require('mongoose');
const { ALLOWED_SLOTS, VISIT_TYPES } = require('../utils/constants');

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      enum: ALLOWED_SLOTS,
      required: true,
    },
    visitType: {
      type: String,
      enum: VISIT_TYPES,
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true }
);

// Fast lookup for a patient's appointment history sorted newest-first
appointmentSchema.index({ patientId: 1, date: -1 });

// Race-safe unique slot guard: allows re-booking if previous booking was cancelled (MongoDB 6.0+)
appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] },
    },
  }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
