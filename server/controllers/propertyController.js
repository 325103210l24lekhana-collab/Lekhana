const Property = require('../models/Property');
const Booking = require('../models/Booking');

// Cloudinary URL pattern — must start with https://res.cloudinary.com/
const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/;

/**
 * Validates that every entry in the images array is a Cloudinary-hosted URL.
 * Returns true if the array is empty (no images) or every URL is valid.
 */
const validateCloudinaryUrls = (images) => {
  if (!Array.isArray(images) || images.length === 0) return true;
  return images.every((url) => CLOUDINARY_URL_REGEX.test(url));
};

// @desc  Browse all properties with optional city + maxPrice filters
// @route GET /api/properties
// @access Protected (any role)
const getProperties = async (req, res) => {
  const { city, maxPrice } = req.query;
  const filter = {};

  if (city)     filter.city  = { $regex: city, $options: 'i' };
  if (maxPrice) filter.price = { $lte: Number(maxPrice) };

  const properties = await Property.find(filter).populate('landlord', 'name');
  res.json(properties);
};

// @desc  Get a single property by ID
// @route GET /api/properties/:id
// @access Protected (any role)
const getPropertyById = async (req, res) => {
  const property = await Property.findById(req.params.id).populate('landlord', 'name');

  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }

  res.json(property);
};

// @desc  Get all properties owned by the authenticated landlord
// @route GET /api/properties/mine
// @access Protected (landlord only)
const getMyListings = async (req, res) => {
  const properties = await Property.find({ landlord: req.user._id });
  res.json(properties);
};

// @desc  Create a new property listing
// @route POST /api/properties
// @access Protected (landlord only)
const createProperty = async (req, res) => {
  const { title, city, address, price, description, images } = req.body;

  // Validate required fields
  if (!title || !city || !address || price === undefined || price === null || price === '') {
    return res.status(400).json({
      message: 'title, city, address, and price are required',
    });
  }

  // Validate Cloudinary image URLs
  if (!validateCloudinaryUrls(images)) {
    return res.status(400).json({
      message: 'All image URLs must be hosted on Cloudinary (https://res.cloudinary.com/...)',
    });
  }

  const property = await Property.create({
    landlord: req.user._id,
    title,
    description: description || '',
    city,
    address,
    price,
    images: images || [],
  });

  res.status(201).json(property);
};

// @desc  Update an existing property (owner only)
// @route PUT /api/properties/:id
// @access Protected (landlord only)
const updateProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }

  // Ownership check
  if (property.landlord.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Forbidden: you do not own this property' });
  }

  const { title, city, address, price, description, images } = req.body;

  // Validate Cloudinary image URLs if images are being updated
  if (images !== undefined && !validateCloudinaryUrls(images)) {
    return res.status(400).json({
      message: 'All image URLs must be hosted on Cloudinary (https://res.cloudinary.com/...)',
    });
  }

  // Apply updates (only update fields that were supplied)
  if (title !== undefined)       property.title       = title;
  if (description !== undefined) property.description = description;
  if (city !== undefined)        property.city        = city;
  if (address !== undefined)     property.address     = address;
  if (price !== undefined)       property.price       = price;
  if (images !== undefined)      property.images      = images;

  const updatedProperty = await property.save();
  res.json(updatedProperty);
};

// @desc  Delete a property and cascade-delete its bookings (owner only)
// @route DELETE /api/properties/:id
// @access Protected (landlord only)
const deleteProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    return res.status(404).json({ message: 'Property not found' });
  }

  // Ownership check
  if (property.landlord.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Forbidden: you do not own this property' });
  }

  const propertyId = property._id;

  // Delete the property
  await Property.findByIdAndDelete(propertyId);

  // Cascade-delete all bookings associated with this property
  await Booking.deleteMany({ property: propertyId });

  res.json({ message: 'Property and associated bookings deleted successfully' });
};

module.exports = {
  getProperties,
  getPropertyById,
  getMyListings,
  createProperty,
  updateProperty,
  deleteProperty,
};
