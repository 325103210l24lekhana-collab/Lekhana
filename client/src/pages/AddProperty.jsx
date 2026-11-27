import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import cloudinaryUpload from '../utils/cloudinaryUpload';
import './AddProperty.css';

const AddProperty = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    city: '',
    address: '',
    price: '',
  });

  const [imageFiles, setImageFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleFileChange = (e) => {
    setImageFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      // Upload all selected images to Cloudinary
      const imageUrls = [];

      for (const file of imageFiles) {
        const url = await cloudinaryUpload(file);
        imageUrls.push(url);
      }

      // Save property to backend
      await api.post('/properties', {
        title: form.title,
        description: form.description,
        city: form.city,
        address: form.address,
        price: Number(form.price),
        images: imageUrls,
      });

      setSuccess('Property listed successfully!');

      setTimeout(() => {
        navigate('/landlord/listings');
      }, 1000);
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          err.message ||
          'Failed to create property. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="add-property-page">
      <div className="add-property-card">
        <h1>Add New Property</h1>

        {error && <p className="add-property-error">{error}</p>}
        {success && <p className="add-property-success">{success}</p>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={form.city}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Monthly Rent</label>
            <input
              type="number"
              name="price"
              value={form.price}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div className="form-group">
            <label>Property Images</label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleFileChange}
            />

            {imageFiles.length > 0 && (
              <p>{imageFiles.length} image(s) selected</p>
            )}
          </div>

          <button type="submit" disabled={submitting}>
            {submitting ? 'Uploading...' : 'Add Property'}
          </button>
        </form>
      </div>
    </main>
  );
};

export default AddProperty;