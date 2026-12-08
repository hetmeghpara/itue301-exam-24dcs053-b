import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const BookAppointmentPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const { ok, data } = await apiFetch('/doctors');
        if (ok && Array.isArray(data)) {
          setDoctors(data);
          const firstAvailable = data.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctor(firstAvailable._id);
          }
        } else {
          setError('Unable to load doctors.');
        }
      } catch {
        setError('Unable to load doctors.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    loadDoctors();
  }, []);

  // Compute payable fee during render from selected doctor and visit type (no fee state)
  const selectedDoctor = doctors.find((d) => d._id === doctor);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const { ok, status, data } = await apiFetch('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (status === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!ok) {
        setError(data.message || 'Booking failed');
        return;
      }

      setBookedNo(data.appointmentNo);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card form-card">
        <h1 className="page-title">Book Appointment</h1>

        {loadingDoctors ? (
          <p className="muted-text">Loading doctors…</p>
        ) : (
          <form onSubmit={handleSubmit} className="form">
            {error && <p className="alert-error">{error}</p>}
            {bookedNo && (
              <p className="alert-success">
                Appointment booked! Confirmation No: <strong>{bookedNo}</strong>
              </p>
            )}

            <label className="form-label">
              Doctor
              <select
                className="form-input"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a doctor
                </option>
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    {!doc.isAvailable ? ' [Unavailable]' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">
              Date
              <input
                type="date"
                className="form-input"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>

            <label className="form-label">
              Time Slot
              <select
                className="form-input"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                required
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-label">
              Visit Type
              <select
                className="form-input"
                value={visitType}
                onChange={(e) => setVisitType(e.target.value)}
              >
                <option value="in-person">In-Person</option>
                <option value="video">Video (20% off)</option>
              </select>
            </label>

            <p className="fee-banner">Payable fee: ₹{payableFee}</p>

            <button type="submit" className="btn-primary" disabled={submitting || !doctor}>
              {submitting ? 'Booking…' : 'Confirm Booking'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
