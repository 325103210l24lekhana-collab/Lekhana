import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import BookingStatusBadge from '../components/BookingStatusBadge';
import './MyBookings.css';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmingId, setConfirmingId] = useState('');

  const fetchBookings = useCallback(async () => {
    try {
      const res = await api.get('/bookings/mine');
      setBookings(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  const confirmBooking = async (bookingId) => {
    setConfirmingId(bookingId);
    setError('');
    try {
      await api.patch(`/bookings/${bookingId}/confirm`);
      await fetchBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to confirm this booking.');
    } finally {
      setConfirmingId('');
    }
  };

  const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
  if (loading) return <main className="my-bookings-page"><p className="my-bookings-loading" aria-live="polite">Loading your bookings…</p></main>;

  return (
    <main className="my-bookings-page">
      <h1 className="my-bookings-title">My Bookings</h1>
      {error && <div className="my-bookings-error" role="alert">{error}</div>}
      {!error && bookings.length === 0 && <p className="my-bookings-empty">You haven't submitted any booking requests yet.</p>}
      {bookings.length > 0 && <ul className="my-bookings-list" role="list">
        {bookings.map((booking) => {
          const landlord = booking.status === 'approved' ? booking.property?.landlord : null;
          return <li key={booking._id} className="my-bookings-card">
            <div className="my-bookings-card__header"><h2 className="my-bookings-card__property">{booking.property?.title ?? 'Unknown Property'}</h2><BookingStatusBadge status={booking.status} /></div>
            <dl className="my-bookings-card__details">
              <div className="my-bookings-card__detail-row"><dt>Move-in Date</dt><dd>{formatDate(booking.moveInDate)}</dd></div>
              <div className="my-bookings-card__detail-row"><dt>End Date</dt><dd>{formatDate(booking.endDate)}</dd></div>
              {booking.property?.city && <div className="my-bookings-card__detail-row"><dt>City</dt><dd>{booking.property.city}</dd></div>}
              {booking.property?.price != null && <div className="my-bookings-card__detail-row"><dt>Rent</dt><dd>₹{booking.property.price.toLocaleString('en-IN')} / month</dd></div>}
            </dl>
            {booking.status === 'approved' && <section className="booking-contact">
              <h3>Landlord Contact Number</h3>
              <p>Phone: {booking.property?.landlord?.phone ? <a href={`tel:${booking.property.landlord.phone}`}>{booking.property.landlord.phone}</a> : 'Not provided'}</p>
            </section>}
            {booking.status === 'pending' && booking.landlordApproved && <section className="booking-contact-note">
              <p>The landlord approved this request. Confirm it to complete approval and reveal the contact number.</p>
              <button type="button" disabled={confirmingId === booking._id} onClick={() => confirmBooking(booking._id)}>{confirmingId === booking._id ? 'Confirming…' : 'Confirm Booking'}</button>
            </section>}
            {booking.status === 'pending' && !booking.landlordApproved && <p className="booking-contact-note">Waiting for the landlord's approval. Contact numbers stay hidden until both sides approve.</p>}
            {booking.status === 'rejected' && <p className="booking-contact-note">This booking was rejected. Contact numbers remain hidden.</p>}
          </li>;
        })}
      </ul>}
    </main>
  );
};
export default MyBookings;
