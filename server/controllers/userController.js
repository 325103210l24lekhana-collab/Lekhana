const User = require('../models/User');

// Return only the authenticated user's phone number for profile editing.
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('phone');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json({ phone: user.phone || '' });
};

const updateMyProfile = async (req, res) => {
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const normalizedPhone = phone.replace(/[ ()-]/g, '');

  // Accept 7–15 digits, optionally prefixed with + (for example, +919876543210).
  if (!/^\\+?\\d{7,15}$/.test(normalizedPhone)) {
    return res.status(400).json({ message: 'Please enter a valid contact number (7–15 digits).' });
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { $set: { phone } },
    { new: true, runValidators: true }
  ).select('phone');

  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json({ message: 'Contact number saved successfully.', phone: user.phone });
};

module.exports = { getMyProfile, updateMyProfile };
