# HouseHunt — Rental Property Listing and Booking Platform

HouseHunt is a full-stack web application that connects renters with landlords. Landlords can create and manage property listings and review booking requests. Renters can browse properties, save favourites, and submit booking requests.

## Features

- Separate renter and landlord accounts with JWT authentication and role-based routes.
- Browse properties and filter by city and maximum monthly rent.
- Property details with image galleries.
- Landlord listing creation, editing, and deletion.
- Renter favourites.
- Booking requests with pending, approved, and rejected statuses.
- Landlord booking management.

## Technology

- Frontend: React 18, Vite, React Router, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JSON Web Tokens and bcryptjs
- Image uploads: Cloudinary unsigned upload preset

## Folder structure

- `client/` — React frontend
- `server/` — Express API, Mongoose models, and Jest tests

## Requirements

Install Node.js (20 LTS recommended) and npm. A MongoDB database is required. Cloudinary credentials are only needed for property image uploads.

## Run the backend

1. Open a terminal in `server/`.
2. Install dependencies: `npm ci`.
3. Copy `.env.example` to `.env`.
4. Set `MONGO_URI` to your MongoDB connection string and set `JWT_SECRET` to a long, random secret.
5. Start the API: `npm start`.

The API uses port `5000` by default. You can set `PORT` in the server environment file.

## Run the frontend

1. Open another terminal in `client/`.
2. Install dependencies: `npm ci`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL=http://localhost:5000/api`.
5. For image uploads, also set `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET`.
6. Start the frontend: `npm run dev`.

Vite prints the local development URL in the terminal.

## Verification commands

From `client/`:
- `npm run build` — production build
- `npm run lint` — ESLint

From `server/`:
- `npm test` — backend Jest tests

Run these commands after installing dependencies. Test the app with your own MongoDB and Cloudinary configuration before submission.

## Main API routes

- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/properties`, `GET /api/properties/:id`
- `GET /api/properties/mine`, `POST /api/properties`, `PUT /api/properties/:id`, `DELETE /api/properties/:id`
- `GET /api/favorites`, `POST /api/favorites/:propertyId`
- `POST /api/bookings`, `GET /api/bookings/mine`, `GET /api/bookings/landlord`, `PATCH /api/bookings/:id/status`

## Security notes

Never commit real `.env` files, MongoDB credentials, JWT secrets, or Cloudinary secrets. Only use the example environment files in Git. Configure CORS to allow only your deployed frontend origin before production deployment.
