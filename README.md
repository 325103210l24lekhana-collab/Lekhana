# HouseHunt

A full-stack rental property listing and booking application. Landlords can publish and manage properties and review booking requests. Renters can browse listings, save favourites, and request bookings.

## Technology

- Frontend: React 18, Vite, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JSON Web Tokens and bcryptjs
- Image hosting: Cloudinary unsigned uploads

## Project structure

- `client/` — React application
- `server/` — Express API and MongoDB models

## Requirements

Install Node.js 20 or newer and have access to a MongoDB database. Cloudinary is optional unless property images are uploaded.

## Backend setup

1. Open a terminal in `server/` and run `npm install`.
2. Copy `.env.example` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
3. Run `npm start` (API listens on port 5000 by default).

## Frontend setup

1. Open another terminal in `client/` and run `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` to `http://localhost:5000/api`.
3. For image uploads, also set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET`.
4. Run `npm run dev` and open the URL printed by Vite.

## Main API routes

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/properties`, `GET /api/properties/:id`
- `GET /api/properties/mine`, `POST /api/properties`, `PUT /api/properties/:id`, `DELETE /api/properties/:id`
- `GET /api/favorites`, `POST /api/favorites/:propertyId`
- `POST /api/bookings`, `GET /api/bookings/mine`, `GET /api/bookings/landlord`, `PATCH /api/bookings/:id/status`

## Security and configuration

Never commit `.env` files, database credentials, JWT secrets, or Cloudinary credentials. Use a long random `JWT_SECRET` in production and configure CORS for the deployed frontend origin.

## Verification

Run `npm run build` in `client/` and `npm test` in `server/` after installing dependencies. A successful build does not replace testing against your own MongoDB and Cloudinary configuration.
