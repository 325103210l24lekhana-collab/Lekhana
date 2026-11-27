import { useState } from 'react';
import './ImageGallery.css';

/**
 * ImageGallery — displays a set of images with prev/next navigation.
 *
 * Props:
 *   images {string[]} — array of image URLs (Cloudinary)
 *   alt    {string}   — alt text prefix used for each image (optional)
 */
const ImageGallery = ({ images = [], alt = 'Property image' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Edge case: no images
  if (!images || images.length === 0) {
    return (
      <div className="image-gallery image-gallery--empty" aria-label="No images available">
        <span className="image-gallery__empty-text">No images available</span>
      </div>
    );
  }

  const total = images.length;
  const showControls = total > 1;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % total);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
  };

  return (
    <div
      className="image-gallery"
      role="region"
      aria-label="Property image gallery"
      onKeyDown={handleKeyDown}
      tabIndex={showControls ? 0 : undefined}
    >
      {/* Main image */}
      <div className="image-gallery__viewport">
        <img
          key={currentIndex}
          src={images[currentIndex]}
          alt={`${alt} ${currentIndex + 1} of ${total}`}
          className="image-gallery__image"
          loading="lazy"
        />

        {/* Prev / Next buttons — only rendered when there is more than one image */}
        {showControls && (
          <>
            <button
              type="button"
              className="image-gallery__btn image-gallery__btn--prev"
              onClick={handlePrev}
              aria-label="Previous image"
            >
              {/* Left chevron */}
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6z" />
              </svg>
            </button>

            <button
              type="button"
              className="image-gallery__btn image-gallery__btn--next"
              onClick={handleNext}
              aria-label="Next image"
            >
              {/* Right chevron */}
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6z" />
              </svg>
            </button>
          </>
        )}
      </div>

      {/* Dot indicators */}
      {showControls && (
        <div className="image-gallery__dots" role="tablist" aria-label="Image navigation">
          {images.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={idx === currentIndex}
              aria-label={`Go to image ${idx + 1}`}
              className={`image-gallery__dot${idx === currentIndex ? ' image-gallery__dot--active' : ''}`}
              onClick={() => setCurrentIndex(idx)}
            />
          ))}
        </div>
      )}

      {/* Counter — shown only with multiple images */}
      {showControls && (
        <p className="image-gallery__counter" aria-live="polite">
          {currentIndex + 1} / {total}
        </p>
      )}
    </div>
  );
};

export default ImageGallery;
