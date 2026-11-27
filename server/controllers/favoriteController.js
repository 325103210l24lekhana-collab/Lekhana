const User = require('../models/User');

// @desc  Toggle a property in/out of the authenticated renter's favorites
// @route POST /api/favorites/:propertyId
// @access Protected (renter only)
const toggleFavorite = async (req, res) => {
  const { propertyId } = req.params;

  const user = await User.findById(req.user._id);

  const isAlreadyFavorited = user.favorites.some(
    (id) => id.toString() === propertyId
  );

  if (isAlreadyFavorited) {
    // Remove from favorites
    await User.findByIdAndUpdate(req.user._id, {
      $pull: { favorites: propertyId },
    });
  } else {
    // Add to favorites (no duplicates)
    await User.findByIdAndUpdate(req.user._id, {
      $addToSet: { favorites: propertyId },
    });
  }

  // Return the updated favorites list (ObjectIds only, no population needed here)
  const updatedUser = await User.findById(req.user._id).select('favorites');

  res.json({ favorites: updatedUser.favorites });
};

// @desc  Get all favorited properties for the authenticated renter
// @route GET /api/favorites
// @access Protected (renter only)
const getFavorites = async (req, res) => {
  const user = await User.findById(req.user._id).populate('favorites');

  res.json(user.favorites);
};

module.exports = {
  toggleFavorite,
  getFavorites,
};
