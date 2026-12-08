// Status pill color mapping
const STATUS_COLORS = {
  booked: { background: '#DBEAFE', color: '#1D4ED8' },
  'checked-in': { background: '#CCFBF1', color: '#0F766E' },
  'in-consultation': { background: '#FFEDD5', color: '#C2410C' },
  completed: { background: '#DCFCE7', color: '#15803D' },
  cancelled: { background: '#E5E7EB', color: '#4B5563' },
};

// Format ISO date string as DD/MM/YYYY in UTC to prevent local timezone shift
const formatUtcDate = (isoDate) => {
  const d = new Date(isoDate);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

// Presentational card: displays all 7 appointment details and never calls API directly
const AppointmentCard = ({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) => {
  const statusStyle = STATUS_COLORS[status] || STATUS_COLORS.booked;

  return (
    <div className="card appointment-card">
      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          <h3 className="doctor-name">{doctorName}</h3>
        </div>

        <div className="badge-group">
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          <span className="status-pill" style={statusStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="card-details">
        <div>
          <span className="detail-label">Date:</span> {formatUtcDate(date)}
        </div>
        <div>
          <span className="detail-label">Time Slot:</span> {timeSlot}
        </div>
        <div>
          <span className="detail-label">Visit Type:</span> {visitType}
        </div>
        <div>
          <span className="detail-label">Fee:</span> ₹{fee}
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn-danger"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel Appointment
          </button>
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
