const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');

const CACHE_KEY = 'doctors:all';

// GET /api/v1/doctors (public, cached for 60s)
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.json(cachedDoctors);
    }

    const doctors = await Doctor.find().lean();
    cache.set(CACHE_KEY, doctors, 60);
    res.set('X-Cache', 'MISS');

    return res.json(doctors);
  } catch (err) {
    return next(err);
  }
};

// PATCH /api/v1/doctors/:id (doctor only: toggle availability and bust cache)
const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    cache.del(CACHE_KEY);
    return res.json(doctor);
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getDoctors,
  toggleDoctorAvailability,
};
