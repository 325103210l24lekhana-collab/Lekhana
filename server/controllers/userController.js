const User = require('../models/User');

// Return only the authenticated user's phone number for profile editing.
const getMyProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('phone');
  if (!user) return res.status(404).json({ message: 'User not found.' });
  return res.json({ phone: user.phone || '' });
};

const updateMyProfile = async (req, res) => {
  const rawPhone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  // Keep digits only for validation/storage; this accepts formats such as
  // +91 98765-43210, (98765) 43210, and 9876543210.
  const digits = rawPhone.replace(/\D/g, '');
  const phone = rawPhone.startsWith('+') ? `+${digits}` : digits;

  if (digits.length < 7 || digits.length > 15) {
    return res.status(400).json({ message: 'Enter a contact number containing 7 to 15 digits.' });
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
