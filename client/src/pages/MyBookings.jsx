import { useState, useEffect } from 'react';
import api from '../api/axios';
import BookingStatusBadge from '../components/BookingStatusBadge';
import './MyBookings.css';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try { const res = await api.get('/bookings/mine'); setBookings(res.data); }
      catch (err) { setError(err.response?.data?.message || 'Failed to load your bookings.'); }
      finally { setLoading(false); }
    };
    fetchBookings();
  }, []);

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
              <h3>Landlord Contact Details</h3>
              <p>Email: {landlord?.email ? <a href={`mailto:${landlord.email}`}>{landlord.email}</a> : 'Not provided'}</p>
              <p>Phone: {landlord?.phone ? <a href={`tel:${landlord.phone}`}>{landlord.phone}</a> : 'Not provided'}</p>
            </section>}
            {booking.status !== 'approved' && <p className="booking-contact-note">Landlord contact details will appear here if your request is approved.</p>}
          </li>;
        })}
      </ul>}
    </main>
  );
};
export default MyBookings;
