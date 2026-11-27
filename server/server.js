require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'HouseHunt API' });
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/properties', require('./routes/propertyRoutes'));
app.use('/api/bookings', require('./routes/bookingRoutes'));
app.use('/api/favorites', require('./routes/favoriteRoutes'));

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found' });
});

// Express 5 forwards rejected async route handlers to this middleware.
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    message: status >= 500 ? 'Internal server error' : err.message,
  });
});

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`HouseHunt API listening on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Unable to start HouseHunt API:', error.message);
      process.exit(1);
    });
}

module.exports = app;
