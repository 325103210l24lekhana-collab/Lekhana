import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import PropertyCard from '../components/PropertyCard';
import './BrowseProperties.css';

const BrowseProperties = () => {
  const [properties, setProperties] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [city, setCity] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch favorites once on mount so we know which cards are favorited
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const res = await api.get('/favorites');
        const ids = new Set(res.data.map((p) => p._id));
        setFavoriteIds(ids);
      } catch {
        // Non-critical — proceed without favorite state
      }
    };
    fetchFavorites();
  }, []);

  // Fetch properties whenever city or maxPrice changes
  const fetchProperties = useCallback(async (cityVal, maxPriceVal) => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (cityVal.trim()) params.city = cityVal.trim();
      if (maxPriceVal !== '' && !isNaN(Number(maxPriceVal)) && Number(maxPriceVal) > 0) {
        params.maxPrice = Number(maxPriceVal);
      }
      const res = await api.get('/properties', { params });
      setProperties(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load properties.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounce re-fetch on filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProperties(city, maxPrice);
    }, 350);
    return () => clearTimeout(timer);
  }, [city, maxPrice, fetchProperties]);

  const handleFavoriteToggle = async (propertyId) => {
    try {
      await api.post(`/favorites/${propertyId}`);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (next.has(propertyId)) {
          next.delete(propertyId);
        } else {
          next.add(propertyId);
        }
        return next;
      });
    } catch (err) {
      // Show a brief alert — non-critical failure
      alert(err.response?.data?.message || 'Failed to update favorite.');
    }
  };

  return (
    <main className="browse-page">
      <div className="browse-page__header">
        <h1 className="browse-page__title">Browse Properties</h1>

        {/* Filter bar */}
        <div className="browse-filters" role="search" aria-label="Filter properties">
          <div className="browse-filters__group">
            <label htmlFor="city-filter" className="browse-filters__label">
              City
            </label>
            <input
              id="city-filter"
              type="text"
              className="browse-filters__input"
              placeholder="e.g. New York"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filter by city"
            />
          </div>

          <div className="browse-filters__group">
            <label htmlFor="price-filter" className="browse-filters__label">
              Max Price ($/mo)
            </label>
            <input
              id="price-filter"
              type="number"
              className="browse-filters__input"
              placeholder="e.g. 2000"
              value={maxPrice}
              min="0"
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Filter by maximum monthly price"
            />
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="browse-error" role="alert">
          {error}
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <p className="browse-loading" aria-live="polite">
          Loading properties…
        </p>
      )}

      {/* Empty state */}
      {!loading && !error && properties.length === 0 && (
        <div className="browse-empty">
          <p>No properties found matching your filters.</p>
          <p className="browse-empty__hint">Try adjusting the city or price filter.</p>
        </div>
      )}

      {/* Property grid */}
      {!loading && properties.length > 0 && (
        <ul className="browse-grid" role="list" aria-label="Property listings">
          {properties.map((property) => (
            <li key={property._id}>
              <PropertyCard
                property={property}
                isFavorited={favoriteIds.has(property._id)}
                onFavoriteToggle={handleFavoriteToggle}
              />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default BrowseProperties;
