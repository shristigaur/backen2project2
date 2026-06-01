# Appointment Booking System

A small Node.js and Express.js appointment booking system with a responsive browser UI and a JSON REST API.

## Features

- Create, update, list, and delete appointments
- Prevents overlapping bookings
- Responsive booking interface served by Express
- REST API for integration with other clients

## Run locally

```bash
npm install
npm run dev
```

Create a `.env` file in the project root with `MONGODB_URI`, `MONGODB_DB_NAME`, and `PORT`.

Open http://localhost:3000 in your browser.

## API

- `GET /api/health`
- `GET /api/appointments`
- `GET /api/appointments/:id`
- `POST /api/appointments`
- `PUT /api/appointments/:id`
- `DELETE /api/appointments/:id`
- `GET /api/appointments/availability/daily/:date`

## Example payload

```json
{
  "customerName": "Avery Stone",
  "customerEmail": "avery@example.com",
  "service": "Consultation",
  "startTime": "2026-05-30T15:00:00.000Z",
  "durationMinutes": 30,
  "notes": "First-time appointment"
}
```
