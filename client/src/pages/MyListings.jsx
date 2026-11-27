import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import './MyListings.css';

const MyListings = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await api.get('/properties/mine');
        setProperties(res.data);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load your listings.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this property? This cannot be undone.'
    );
    if (!confirmed) return;

    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete property.');
    }
  };

  if (loading) {
    return (
      <main className="my-listings-page">
        <p className="my-listings-loading" aria-live="polite">
          Loading your listings…
        </p>
      </main>
    );
  }

  return (
    <main className="my-listings-page">
      <div className="my-listings-header">
        <h1 className="my-listings-title">My Listings</h1>
        <Link to="/landlord/listings/new" className="btn-primary my-listings-add-btn">
          + Add Property
        </Link>
      </div>

      {error && (
        <div className="my-listings-error" role="alert">
          {error}
        </div>
      )}

      {!error && properties.length === 0 && (
        <div className="my-listings-empty">
          <p>You haven't listed any properties yet.</p>
          <Link to="/landlord/listings/new" className="btn-primary my-listings-cta">
            Add your first property
          </Link>
        </div>
      )}

      {properties.length > 0 && (
        <ul className="my-listings-list" role="list">
          {properties.map((property) => {
            const primaryImage =
              property.images && property.images.length > 0
                ? property.images[0]
                : null;

            return (
              <li key={property._id} className="my-listings-item">
                {/* Thumbnail */}
                <div className="my-listings-item__thumb">
                  {primaryImage ? (
                    <img
                      src={primaryImage}
                      alt={property.title}
                      className="my-listings-item__img"
                      loading="lazy"
                    />
                  ) : (
                    <div className="my-listings-item__no-img" aria-hidden="true">
                      No Image
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="my-listings-item__info">
                  <h2 className="my-listings-item__title">{property.title}</h2>
                  <p className="my-listings-item__city">{property.city}</p>
                  <p className="my-listings-item__price">
                    <span className="my-listings-item__price-amount">
                      ${property.price.toLocaleString()}
                    </span>
                    <span className="my-listings-item__price-period"> / month</span>
                  </p>
                </div>

                {/* Actions */}
                <div className="my-listings-item__actions">
                  <Link
                    to={`/landlord/listings/${property._id}/edit`}
                    className="my-listings-btn my-listings-btn--edit"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="my-listings-btn my-listings-btn--delete"
                    onClick={() => handleDelete(property._id)}
                  >
                    Delete
                  </button>
                  <Link
                    to="/landlord/bookings"
                    className="my-listings-btn my-listings-btn--bookings"
                  >
                    View Bookings
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};

export default MyListings;
