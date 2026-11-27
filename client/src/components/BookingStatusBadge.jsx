import './BookingStatusBadge.css';

/**
 * BookingStatusBadge — displays a colored status badge for a booking.
 *
 * Props:
 *   status {string} — one of 'pending', 'approved', 'rejected'
 */
const BookingStatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase();

  // Map status to CSS class and display label
  const classMap = {
    pending: 'badge-pending',
    approved: 'badge-approved',
    rejected: 'badge-rejected',
  };

  const labelMap = {
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
  };

  const badgeClass = classMap[normalized] || 'badge-pending';
  const label = labelMap[normalized] || status;

  return (
    <span
      className={`booking-status-badge ${badgeClass}`}
      role="status"
      aria-label={`Booking status: ${label}`}
    >
      {label}
    </span>
  );
};

export default BookingStatusBadge;
