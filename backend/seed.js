require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing records cleanly
    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({});

    // Insert 4 doctors (at least one unavailable)
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Ananya Sharma',
        specialization: 'Cardiology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Mehta',
        specialization: 'Dermatology',
        consultationFee: 400,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'General Medicine',
        consultationFee: 300,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Patel',
        specialization: 'Orthopedics',
        consultationFee: 600,
        isAvailable: false,
      },
    ]);

    // Hash demo account passwords
    const patientPassword = await bcrypt.hash('patient123', 10);
    const doctorPassword = await bcrypt.hash('doctor123', 10);

    await User.insertMany([
      {
        name: 'Aarav Verma',
        email: 'patient@medislot.com',
        password: patientPassword,
        phone: '9876543210',
        role: 'patient',
      },
      {
        name: 'Dr. Ananya Sharma',
        email: 'doctor@medislot.com',
        password: doctorPassword,
        phone: '9123456780',
        role: 'doctor',
      },
    ]);

    // Ensure Appointment indexes (including partial unique index) exist in MongoDB
    await Appointment.syncIndexes();

    console.log('Seed completed successfully.');
    console.log(`Inserted ${doctors.length} doctors.`);
    console.log('Sample Credentials:');
    console.log('  Patient -> email: patient@medislot.com | password: patient123');
    console.log('  Doctor  -> email: doctor@medislot.com  | password: doctor123');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedData();
