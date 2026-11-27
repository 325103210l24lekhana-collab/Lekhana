require('dotenv').config();
//require('express-async-errors');

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Route mounting placeholders
// Auth routes
app.use('/api/auth', require('./routes/authRoutes'));

// Property routes
app.use('/api/properties', require('./routes/propertyRoutes'));

// Booking routes
app.use('/api/bookings', require('./routes/bookingRoutes'));

// Favorites routes
app.use('/api/favorites', require('./routes/favoriteRoutes'));

// Global error handler
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
