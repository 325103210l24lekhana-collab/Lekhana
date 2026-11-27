import { useState, useEffect } from 'react';
import api from '../api/axios';
import BookingStatusBadge from '../components/BookingStatusBadge';
import './ManageBookings.css';

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/landlord');
        setBookings(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load bookings.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const updateStatus = async (bookingId, newStatus) => {
    setActionError('');
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: newStatus } : b
        )
      );
    } catch (err) {
      setActionError(
        err.response?.data?.message || `Failed to ${newStatus} booking.`
      );
    }
  };

  if (loading) {
    return (
      <main className="manage-bookings-page">
        <p className="manage-bookings-loading" aria-live="polite">
          Loading bookings…
        </p>
      </main>
    );
  }

  return (
    <main className="manage-bookings-page">
      <h1 className="manage-bookings-title">Manage Bookings</h1>

      {error && (
        <div className="manage-bookings-error" role="alert">
          {error}
        </div>
      )}

      {actionError && (
        <div className="manage-bookings-error" role="alert">
          {actionError}
        </div>
      )}

      {!error && bookings.length === 0 && (
        <p className="manage-bookings-empty">
          No booking requests yet.
        </p>
      )}

      {bookings.length > 0 && (
        <ul className="manage-bookings-list" role="list">
          {bookings.map((booking) => (
            <li key={booking._id} className="manage-bookings-card">
              {/* Header row: property title + status badge */}
              <div className="manage-bookings-card__header">
                <h2 className="manage-bookings-card__property">
                  {booking.property?.title ?? 'Unknown Property'}
                </h2>
                <BookingStatusBadge status={booking.status} />
              </div>

              {/* Booking details */}
              <dl className="manage-bookings-card__details">
                <div className="manage-bookings-card__detail-row">
                  <dt>Renter</dt>
                  <dd>{booking.renter?.name ?? '—'}</dd>
                </div>
                <div className="manage-bookings-card__detail-row">
                  <dt>Move-in Date</dt>
                  <dd>
                    {booking.startDate
                      ? new Date(booking.startDate).toLocaleDateString()
                      : '—'}
                  </dd>
                </div>
                <div className="manage-bookings-card__detail-row">
                  <dt>End Date</dt>
                  <dd>
                    {booking.endDate
                      ? new Date(booking.endDate).toLocaleDateString()
                      : '—'}
                  </dd>
                </div>
              </dl>

              {/* Approve / Reject actions — only for pending bookings */}
              {booking.status === 'pending' && (
                <div className="manage-bookings-card__actions">
                  <button
                    type="button"
                    className="manage-bookings-btn manage-bookings-btn--approve"
                    onClick={() => updateStatus(booking._id, 'approved')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="manage-bookings-btn manage-bookings-btn--reject"
                    onClick={() => updateStatus(booking._id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default ManageBookings;
