const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const calcFee = require('../utils/calcFee');
const { STATUS_FLOW } = require('../utils/constants');

// POST /api/v1/appointments (patient only)
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // (a) Doctor must exist and be available
    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Doctor not found or currently unavailable',
      });
    }

    // (b) Friendly duplicate slot check (unique partial index guards race conditions)
    const existing = await Appointment.findOne({
      doctorId,
      date,
      timeSlot,
      status: { $ne: 'cancelled' },
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Slot already booked',
      });
    }

    // (c) Always compute fee on the server, ignoring any client fee
    const fee = calcFee(doctor.consultationFee, visitType);

    // (d) Generate readable unique appointment number
    const randomDigits = Math.floor(100 + Math.random() * 900);
    const appointmentNo = `MS${Date.now()}${randomDigits}`;

    // (e) Save, emit async reminder event, and respond 201 immediately
    const appointment = await Appointment.create({
      appointmentNo,
      patientId: req.user.id,
      doctorId,
      date,
      timeSlot,
      visitType,
      fee,
    });

    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json(appointment);
  } catch (err) {
    return next(err);
  }
};

// GET /api/v1/appointments/my (patient only)
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    return res.json(appointments);
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/appointments/:id/cancel (owning patient only, while status is 'booked')
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own appointments',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only booked appointments can be cancelled',
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    return res.json(appointment);
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/appointments/:id/status (doctor only: strict forward-only step)
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const currentIndex = STATUS_FLOW.indexOf(appointment.status);
    const allowedNext = currentIndex !== -1 ? STATUS_FLOW[currentIndex + 1] : null;

    if (!allowedNext || status !== allowedNext) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${appointment.status}'`,
      });
    }

    appointment.status = status;
    await appointment.save();

    return res.json(appointment);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
