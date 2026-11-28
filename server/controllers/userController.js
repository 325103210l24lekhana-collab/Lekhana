const User = require('../models/User');

// Return only the authenticated user's own editable profile.
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('name email phone role');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json(user);
};

const updateMyProfile = async (req, res) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  if (phone && !/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
    return res.status(400).json({ message: 'Please enter a valid phone number.' });
  }

  const duplicate = await User.findOne({ email, _id: { $ne: req.user._id } });
  if (duplicate) return res.status(409).json({ message: 'That email address is already used by another account.' });

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { email, phone } },
    { new: true, runValidators: true }
  ).select('name email phone role');

  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json({ message: 'Profile updated successfully.', user });
};

module.exports = { getMyProfile, updateMyProfile };
