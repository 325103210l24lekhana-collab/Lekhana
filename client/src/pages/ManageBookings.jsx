import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import BookingStatusBadge from '../components/BookingStatusBadge';
import './ManageBookings.css';

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchBookings = useCallback(async () => {
    try {
      const res = await api.get('/bookings/landlord');
      setBookings(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const updateStatus = async (bookingId, newStatus) => {
    setActionError('');
    setUpdatingId(bookingId);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      await fetchBookings();
    } catch (err) {
      setActionError(err.response?.data?.message || `Failed to ${newStatus} booking.`);
    } finally {
      setUpdatingId('');
    }
  };

  if (loading) return <main className="manage-bookings-page"><p className="manage-bookings-loading" aria-live="polite">Loading bookings…</p></main>;

  return <main className="manage-bookings-page">
    <h1 className="manage-bookings-title">Manage Bookings</h1>
    {error && <div className="manage-bookings-error" role="alert">{error}</div>}
    {actionError && <div className="manage-bookings-error" role="alert">{actionError}</div>}
    {!error && bookings.length === 0 && <p className="manage-bookings-empty">No booking requests yet.</p>}
    {bookings.length > 0 && <ul className="manage-bookings-list" role="list">
      {bookings.map((booking) => <li key={booking._id} className="manage-bookings-card">
        <div className="manage-bookings-card__header"><h2 className="manage-bookings-card__property">{booking.property?.title ?? 'Unknown Property'}</h2><BookingStatusBadge status={booking.status} /></div>
        <dl className="manage-bookings-card__details">
          <div className="manage-bookings-card__detail-row"><dt>Renter</dt><dd>{booking.renter?.name ?? '—'}</dd></div>
          <div className="manage-bookings-card__detail-row"><dt>Move-in Date</dt><dd>{booking.moveInDate ? new Date(booking.moveInDate).toLocaleDateString() : '—'}</dd></div>
          <div className="manage-bookings-card__detail-row"><dt>End Date</dt><dd>{booking.endDate ? new Date(booking.endDate).toLocaleDateString() : '—'}</dd></div>
        </dl>
        {booking.status === 'approved' && <section className="booking-contact">
          <h3>Renter Contact Number</h3>
          <p>Phone: {booking.renter?.phone ? <a href={`tel:${booking.renter.phone}`}>{booking.renter.phone}</a> : 'Not provided'}</p>
        </section>}
        {booking.status === 'pending' && booking.landlordApproved && <p className="booking-contact-note">You approved this request. Waiting for the renter's confirmation; contact number remains hidden.</p>}
        {booking.status === 'pending' && !booking.landlordApproved && <p className="booking-contact-note">Renter contact number remains hidden until both sides approve.</p>}
        {booking.status === 'pending' && !booking.landlordApproved && <div className="manage-bookings-card__actions">
          <button type="button" className="manage-bookings-btn manage-bookings-btn--approve" disabled={updatingId === booking._id} onClick={() => updateStatus(booking._id, 'approved')}>{updatingId === booking._id ? 'Updating…' : 'Approve'}</button>
          <button type="button" className="manage-bookings-btn manage-bookings-btn--reject" disabled={updatingId === booking._id} onClick={() => updateStatus(booking._id, 'rejected')}>Reject</button>
        </div>}
      </li>)}
    </ul>}
  </main>;
};
export default ManageBookings;
