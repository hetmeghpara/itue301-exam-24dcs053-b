import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const MyAppointmentsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const { ok, status: httpStatus, data } = await apiFetch('/appointments/my');

        if (httpStatus === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!ok) {
          setError('Unable to load your appointments. Please try again.');
          return;
        }

        setAppointments(data);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const { ok, status: httpStatus, data } = await apiFetch(
        `/appointments/${target._id}/cancel`,
        { method: 'PATCH' }
      );

      if (httpStatus === 401) {
        logout();
        navigate('/');
        return;
      }

      if (!ok) {
        setError(data.message || 'Unable to cancel appointment.');
        return;
      }

      // Replace only the cancelled item in state without re-fetching
      setAppointments((prev) =>
        prev.map((item) => (item._id === target._id ? data : item))
      );
    } catch {
      setError('Unable to cancel appointment.');
    }
  };

  // Client-side filtering across status and visit type
  const filteredAppointments = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>

        <div className="filters">
          <select
            className="form-input filter-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            <option value="booked">booked</option>
            <option value="checked-in">checked-in</option>
            <option value="in-consultation">in-consultation</option>
            <option value="completed">completed</option>
            <option value="cancelled">cancelled</option>
          </select>

          <select
            className="form-input filter-select"
            value={type}
            onChange={(e) => setType(e.target.value)}
            aria-label="Filter by visit type"
          >
            <option value="All">All Visit Types</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </div>
      </div>

      {loading && <p className="muted-text">Loading your appointments…</p>}
      {error && <p className="alert-error">{error}</p>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="card empty-state">
          <p className="empty-title">No appointments found</p>
          <p className="muted-text">
            {appointments.length === 0
              ? 'You have not booked any clinic visits yet.'
              : 'No appointments match the selected filters.'}
          </p>
          {appointments.length === 0 && (
            <Link to="/book" className="btn-primary empty-cta">
              Book Appointment
            </Link>
          )}
        </div>
      )}

      <div className="appointments-grid">
        {filteredAppointments.map((a) => (
          <AppointmentCard
            key={a._id}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorId.name}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
};

export default MyAppointmentsPage;
