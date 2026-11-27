import { Link } from 'react-router-dom';
import './PropertyCard.css';

/**
 * PropertyCard — displays a property listing as a card.
 *
 * Props:
 *   property      {Object}   — property data (title, city, price, images, _id)
 *   isFavorited   {boolean}  — whether this property is in the renter's favorites
 *   onFavoriteToggle {Function} — called when the heart button is clicked; receives property._id
 */
const PropertyCard = ({ property, isFavorited = false, onFavoriteToggle }) => {
  const { _id, title, city, price, images } = property;
  const primaryImage = images && images.length > 0 ? images[0] : null;

  const handleFavoriteClick = (e) => {
    // Prevent the click from navigating to the details page
    e.preventDefault();
    e.stopPropagation();
    if (onFavoriteToggle) {
      onFavoriteToggle(_id);
    }
  };

  return (
    <article className="property-card">
      <Link to={`/renter/properties/${_id}`} className="property-card__link">
        {/* Image */}
        <div className="property-card__image-wrapper">
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={title}
              className="property-card__image"
              loading="lazy"
            />
          ) : (
            <div className="property-card__image-placeholder" aria-hidden="true">
              <span>No Image</span>
            </div>
          )}

          {/* Favorite toggle button */}
          {onFavoriteToggle && (
            <button
              type="button"
              className={`property-card__favorite-btn${isFavorited ? ' property-card__favorite-btn--active' : ''}`}
              onClick={handleFavoriteClick}
              aria-label={isFavorited ? `Remove ${title} from favorites` : `Add ${title} to favorites`}
              aria-pressed={isFavorited}
            >
              {/* Heart icon — filled when favorited, outline when not */}
              <svg
                className="property-card__heart-icon"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                focusable="false"
              >
                {isFavorited ? (
                  /* Filled heart */
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
                    2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09
                    C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5
                    c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                ) : (
                  /* Outline heart */
                  <path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3
                    C4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32
                    C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1
                    -.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87
                    C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z" />
                )}
              </svg>
            </button>
          )}
        </div>

        {/* Card body */}
        <div className="property-card__body">
          <h3 className="property-card__title">{title}</h3>
          <p className="property-card__city">{city}</p>
          <p className="property-card__price">
            <span className="property-card__price-amount">
              ${price.toLocaleString()}
            </span>
            <span className="property-card__price-period"> / month</span>
          </p>
        </div>
      </Link>
    </article>
  );
};

export default PropertyCard;
