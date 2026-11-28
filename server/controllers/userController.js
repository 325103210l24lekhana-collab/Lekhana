const User = require('../models/User');

// Return only the authenticated user's phone number for profile editing.
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('phone');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json({ phone: user.phone || '' });
};

const updateMyProfile = async (req, res) => {
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';

  if (!phone || !/^\\+?[0-9\\s()-]{7,20}$/.test(phone)) {
    return res.status(400).json({ message: 'Please enter a valid contact number.' });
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
