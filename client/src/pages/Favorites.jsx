import { useState, useEffect } from 'react';
import api from '../api/axios';
import PropertyCard from '../components/PropertyCard';
import './Favorites.css';

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await api.get('/favorites');
        setFavorites(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load your favorites.');
      } finally {
        setLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  // Toggle (unfavorite) a property — calls API and removes card from local state
  const handleFavoriteToggle = async (propertyId) => {
    try {
      await api.post(`/favorites/${propertyId}`);
      // Remove the unfavorited card from the list
      setFavorites((prev) => prev.filter((p) => p._id !== propertyId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update favorite.');
    }
  };

  if (loading) {
    return (
      <main className="favorites-page">
        <p className="favorites-loading" aria-live="polite">
          Loading your favorites…
        </p>
      </main>
    );
  }

  return (
    <main className="favorites-page">
      <h1 className="favorites-title">My Favorites</h1>

      {error && (
        <div className="favorites-error" role="alert">
          {error}
        </div>
      )}

      {!error && favorites.length === 0 && (
        <div className="favorites-empty">
          <p>You haven't saved any properties yet.</p>
          <p className="favorites-empty__hint">
            Browse properties and tap the heart icon to save them here.
          </p>
        </div>
      )}

      {favorites.length > 0 && (
        <ul className="favorites-grid" role="list" aria-label="Favorited properties">
          {favorites.map((property) => (
            <li key={property._id}>
              <PropertyCard
                property={property}
                isFavorited={true}
                onFavoriteToggle={handleFavoriteToggle}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Favorites;
