// Fixed clinic slots, visit types, and valid sequential status transitions
const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const VISIT_TYPES = ['in-person', 'video'];

const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];

module.exports = {
  ALLOWED_SLOTS,
  VISIT_TYPES,
  STATUS_FLOW,
};
