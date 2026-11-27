const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);

    req.user = await User.findById(decoded.id).select('-password');

    console.log("========== AUTH ==========");
    console.log(req.user);

    if (!req.user)
      return res.status(401).json({ message: 'User not found' });

    next();
  } catch (err) {
    console.log(err);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { protect };