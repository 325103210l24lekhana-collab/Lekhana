import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

const Profile = () => {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({ email: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get('/users/me');
        setForm({ email: data.email || '', phone: data.phone || '' });
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load your profile.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setSuccess('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', form);
      updateUser(data.user);
      setForm({ email: data.user.email, phone: data.user.phone || '' });
      setSuccess('Your contact details have been saved.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save your profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="profile-page"><p>Loading profile…</p></main>;

  return (
    <main className="profile-page">
      <section className="profile-card">
        <h1>My Profile</h1>
        <p className="profile-intro">Keep your contact details up to date. They are shared with the other party only after a booking is approved.</p>
        {error && <p className="profile-message profile-message--error" role="alert">{error}</p>}
        {success && <p className="profile-message profile-message--success" role="status">{success}</p>}
        <form onSubmit={handleSubmit}>
          <label htmlFor="profile-email">Email address</label>
          <input id="profile-email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} />
          <label htmlFor="profile-phone">Phone number</label>
          <input id="profile-phone" name="phone" type="tel" autoComplete="tel" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} />
          <p className="profile-note">Your email is also your login ID. If you change it, use the new email next time you log in.</p>
          <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Contact Details'}</button>
        </form>
      </section>
    </main>
  );
};

export default Profile;
