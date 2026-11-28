import { useEffect, useState } from 'react';
import api from '../api/axios';
import './Profile.css';

const Profile = () => {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/users/me');
        setPhone(data.phone || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load your contact number.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', { phone });
      setPhone(data.phone || '');
      setSuccess('Your contact number has been saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save your contact number.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="profile-page"><p>Loading profile…</p></main>;

  return (
    <main className="profile-page">
      <section className="profile-card">
        <h1>My Profile</h1>
        <p className="profile-intro">Add or update your contact number. It is shared with the other party only after a booking is approved.</p>
        {error && <p className="profile-message profile-message--error" role="alert">{error}</p>}
        {success && <p className="profile-message profile-message--success" role="status">{success}</p>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="profile-phone">Contact number</label>
          <input
            id="profile-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="+91 98765 43210"
            pattern="\\+?[0-9\\s()\\-]{7,20}"
            required
            value={phone}
            onChange={(event) => { setPhone(event.target.value); setSuccess(''); }}
          />
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Contact Number'}</button>
        </form>
      </section>
    </main>
  );
};

export default Profile;
