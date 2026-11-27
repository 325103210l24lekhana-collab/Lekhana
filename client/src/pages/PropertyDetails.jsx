import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import ImageGallery from '../components/ImageGallery';
import './PropertyDetails.css';

const PropertyDetails = () => {
  const { id } = useParams();

  // Property state
  const [property, setProperty] = useState(null);
  const [loadingProperty, setLoadingProperty] = useState(true);
  const [propertyError, setPropertyError] = useState('');

  // Favorite state
  const [isFavorited, setIsFavorited] = useState(false);
  const [favToggling, setFavToggling] = useState(false);

  // Booking form state
  const [moveInDate, setMoveInDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch property details
  useEffect(() => {
    const fetchProperty = async () => {
      setLoadingProperty(true);
      setPropertyError('');
      try {
        const res = await api.get(`/properties/${id}`);
        setProperty(res.data);
      } catch (err) {
        setPropertyError(
          err.response?.data?.message || 'Failed to load property details.'
        );
      } finally {
        setLoadingProperty(false);
      }
    };
    fetchProperty();
  }, [id]);

  // Fetch favorites to set initial isFavorited state
  useEffect(() => {
    const checkFavorite = async () => {
      try {
        const res = await api.get('/favorites');
        const isFav = res.data.some((p) => p._id === id);
        setIsFavorited(isFav);
      } catch {
        // Non-critical — proceed
      }
    };
    checkFavorite();
  }, [id]);

  const handleFavoriteToggle = async () => {
    setFavToggling(true);
    try {
      await api.post(`/favorites/${id}`);
      setIsFavorited((prev) => !prev);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favorite.');
    } finally {
      setFavToggling(false);
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    // Client-side date validation (Requirement 15.2, 15.3)
    if (!moveInDate || !endDate) {
      setBookingError('Please select both move-in and end dates.');
      return;
    }

    const moveIn = new Date(moveInDate);
    const end = new Date(endDate);

    if (moveIn >= end) {
      setBookingError('Move-in date must be before the end date.');
      return; // Do NOT call API
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        property: id,
        moveInDate,
        endDate,
      });
      setBookingSuccess('Booking request submitted! It is now pending review by the landlord.');
      setMoveInDate('');
      setEndDate('');
    } catch (err) {
      setBookingError(
        err.response?.data?.message || 'Failed to submit booking request. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Loading state
  if (loadingProperty) {
    return (
      <main className="property-details-page">
        <p className="property-details-loading" aria-live="polite">
          Loading property details…
        </p>
      </main>
    );
  }

  // Error state
  if (propertyError) {
    return (
      <main className="property-details-page">
        <div className="property-details-error" role="alert">
          {propertyError}
        </div>
      </main>
    );
  }

  if (!property) return null;

  return (
    <main className="property-details-page">
      <div className="property-details-layout">
        {/* Left / main content */}
        <div className="property-details-main">
          {/* Gallery */}
          <ImageGallery images={property.images} alt={property.title} />

          {/* Title + favorite toggle */}
          <div className="property-details-title-row">
            <h1 className="property-details-title">{property.title}</h1>
            <button
              type="button"
              className={`property-details-fav-btn${isFavorited ? ' property-details-fav-btn--active' : ''}`}
              onClick={handleFavoriteToggle}
              disabled={favToggling}
              aria-label={isFavorited ? 'Remove from favorites' : 'Add to favorites'}
              aria-pressed={isFavorited}
            >
              {/* Heart SVG */}
              <svg
                className="property-details-fav-icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
              >
                {isFavorited ? (
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
                    2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
                    C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
                    c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                ) : (
                  <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3
                    C4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32
                    C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1
                    -.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87
                    C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
                )}
              </svg>
              {isFavorited ? 'Saved' : 'Save'}
            </button>
          </div>

          {/* Property details */}
          <dl className="property-details-info">
            <div className="property-details-info__row">
              <dt>City</dt>
              <dd>{property.city}</dd>
            </div>
            <div className="property-details-info__row">
              <dt>Address</dt>
              <dd>{property.address}</dd>
            </div>
            <div className="property-details-info__row">
              <dt>Monthly Rent</dt>
              <dd>
                <span className="property-details-price">
                  ${property.price.toLocaleString()}
                </span>{' '}
                <span className="property-details-price-period">/ month</span>
              </dd>
            </div>
            {property.landlord?.name && (
              <div className="property-details-info__row">
                <dt>Listed by</dt>
                <dd>{property.landlord.name}</dd>
              </div>
            )}
          </dl>

          {/* Description */}
          {property.description && (
            <section className="property-details-description">
              <h2 className="property-details-section-title">Description</h2>
              <p>{property.description}</p>
            </section>
          )}
        </div>

        {/* Right sidebar — booking form */}
        <aside className="property-details-sidebar">
          <div className="booking-form-card">
            <h2 className="booking-form-title">Request a Booking</h2>

            {bookingSuccess && (
              <div className="booking-form-success" role="status">
                {bookingSuccess}
              </div>
            )}

            {!bookingSuccess && (
              <form onSubmit={handleBookingSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="moveInDate">Move-in Date</label>
                  <input
                    id="moveInDate"
                    type="date"
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="endDate">End Date</label>
                  <input
                    id="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    min={moveInDate || new Date().toISOString().split('T')[0]}
                  />
                </div>

                {/* Inline validation error */}
                {bookingError && (
                  <div className="booking-form-error" role="alert">
                    {bookingError}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-primary booking-form-submit"
                  disabled={submitting}
                >
                  {submitting ? 'Submitting…' : 'Request Booking'}
                </button>
              </form>
            )}

            {bookingSuccess && (
              <button
                type="button"
                className="btn-primary booking-form-submit booking-form-submit--reset"
                onClick={() => setBookingSuccess('')}
              >
                Submit Another Request
              </button>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
};

export default PropertyDetails;
