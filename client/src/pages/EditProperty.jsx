import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import cloudinaryUpload from '../utils/cloudinaryUpload';
import './EditProperty.css';

const EditProperty = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    address: '',
    price: '',
  });
  const [existingImages, setExistingImages] = useState([]);
  const [newImageFiles, setNewImageFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fetchError, setFetchError] = useState('');

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        const res = await api.get(`/properties/${id}`);
        const { title, description, city, address, price, images } = res.data;
        setForm({
          title: title || '',
          description: description || '',
          city: city || '',
          address: address || '',
          price: price != null ? String(price) : '',
        });
        setExistingImages(images || []);
      } catch (err) {
        setFetchError(
          err.response?.data?.message || 'Failed to load property details.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    setNewImageFiles(Array.from(e.target.files));
  };

  const handleRemoveExistingImage = (url) => {
    setExistingImages((prev) => prev.filter((img) => img !== url));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    // Upload any newly selected files to Cloudinary
    let newUrls = [];
    try {
      for (const file of newImageFiles) {
        const url = await cloudinaryUpload(file);
        newUrls.push(url);
      }
    } catch (uploadErr) {
      setError(uploadErr.message);
      setSubmitting(false);
      return;
    }

    // Merge existing (remaining) images with newly uploaded ones
    const mergedImages = [...existingImages, ...newUrls];

    try {
      await api.put(`/properties/${id}`, {
        title: form.title,
        description: form.description,
        city: form.city,
        address: form.address,
        price: Number(form.price),
        images: mergedImages,
      });
      navigate('/landlord/listings');
    } catch (apiErr) {
      setError(
        apiErr.response?.data?.message || 'Failed to update property. Please try again.'
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="edit-property-page">
        <p className="edit-property-loading" aria-live="polite">
          Loading property details…
        </p>
      </main>
    );
  }

  if (fetchError) {
    return (
      <main className="edit-property-page">
        <div className="edit-property-error" role="alert">
          {fetchError}
        </div>
      </main>
    );
  }

  return (
    <main className="edit-property-page">
      <div className="edit-property-card">
        <h1 className="edit-property-title">Edit Property</h1>

        {error && (
          <div className="edit-property-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
              className="edit-property-textarea"
            />
          </div>

          <div className="form-group">
            <label htmlFor="city">City</label>
            <input
              id="city"
              name="city"
              type="text"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              id="address"
              name="address"
              type="text"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="price">Monthly Rent ($)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          {/* Existing image previews */}
          {existingImages.length > 0 && (
            <div className="edit-property-existing-images">
              <p className="edit-property-section-label">Current Images</p>
              <div className="edit-property-image-grid">
                {existingImages.map((url) => (
                  <div key={url} className="edit-property-image-item">
                    <img
                      src={url}
                      alt="Property"
                      className="edit-property-image-preview"
                      loading="lazy"
                    />
                    <button
                      type="button"
                      className="edit-property-image-remove"
                      onClick={() => handleRemoveExistingImage(url)}
                      aria-label="Remove this image"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New image file input */}
          <div className="form-group">
            <label htmlFor="newImages">Add New Images</label>
            <input
              id="newImages"
              name="newImages"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="edit-property-file-input"
            />
            {newImageFiles.length > 0 && (
              <p className="edit-property-file-count">
                {newImageFiles.length} new file{newImageFiles.length !== 1 ? 's' : ''} selected
              </p>
            )}
          </div>

          <div className="edit-property-form-actions">
            <button
              type="button"
              className="edit-property-btn-cancel"
              onClick={() => navigate('/landlord/listings')}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary edit-property-btn-submit"
              disabled={submitting}
            >
              {submitting ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default EditProperty;
