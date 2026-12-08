# MediSlot Clinic Appointment Booking System

A full-stack MERN clinic appointment booking system with JWT authentication, role-based access control, in-memory doctor caching, async event-driven reminders, and race-safe MongoDB slot indexing.

## MongoDB Setup

1. Install and start **MongoDB 6.0+** locally (required for `$in` inside `partialFilterExpression` on the unique slot index).
2. Default connection string: `mongodb://127.0.0.1:27017/medislot`.
3. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, and `PORT`.

## Run Steps

### Backend
```bash
cd backend
npm install
cp .env.example .env   # then set MONGO_URI, JWT_SECRET, PORT
npm run seed           # clears old data, seeds 4 doctors + sample patient & doctor users
npm start              # runs node server.js (or npm run dev for nodemon)
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api/v1
npm run dev            # starts Vite dev server
```

## Richardson Maturity Model (RMM)

This API implements **Richardson Maturity Model Level 2**.
Endpoints are modeled around distinct resource URIs (`/api/v1/doctors`, `/api/v1/appointments`) and use standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without HATEOAS hypermedia links (Level 3).

## Bundle Size Comparison (`DoctorPanel` Code Splitting)

| Build | Main JS Bundle | Lazy Chunk (`DoctorPanel`) |
| --- | --- | --- |
| Before (`normal import`) | `174.99 kB` (`gzip: 56.43 kB`) | None (bundled into main JS) |
| After (`React.lazy` + `Suspense`) | `176.16 kB` (`gzip: 56.99 kB`) | `0.34 kB` (`gzip: 0.23 kB`) |

## Cache Performance (`GET /api/v1/doctors`)

| Run | Cache Status (`X-Cache`) | Response Time (ms) |
| --- | --- | --- |
| Run 1 | MISS | 6.17 |
| Run 2 | MISS | 17.53 |
| Run 3 | MISS | 12.60 |
| **Average (MISS)** | — | **12.10 ms** |
| Run 1 | HIT | 13.11 |
| Run 2 | HIT | 1.48 |
| Run 3 | HIT | 14.59 |
| **Average (HIT)** | — | **9.73 ms** |

_Interpretation: Serving `GET /api/v1/doctors` from `node-cache` reduces average latency compared to querying MongoDB on a cache miss (with warmed in-memory hits dropping as low as 1.48 ms because database round-trips and serialization are bypassed)._

## Scaling Analysis (Horizontal Multi-Instance)

To scale MediSlot horizontally behind a load balancer, replace the per-instance `node-cache` with a shared **Redis** cache so all instances share invalidations. Move the in-process `EventEmitter` reminder listener to a durable message queue (**BullMQ / RabbitMQ / SQS**) consumed by separate background workers so reminders survive restarts and are not duplicated. Because the `findOne`-then-`save` slot check is not atomic across instances, rely on the MongoDB unique partial index (`11000` -> `409`) or a multi-document transaction to prevent double-booking. Since JWT authentication is already stateless, keeping all shared state in MongoDB, Redis, and the queue makes the Node API tier completely stateless and horizontally scalable.
