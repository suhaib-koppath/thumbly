# Thumbly backend API

Express REST API with MongoDB persistence. All endpoint definitions are kept in `src/routes/`; `app.js` only configures middleware and mounts the API router. Models, repositories, services, controllers, middleware, and shared utilities are organized into their own folders under `src/`.

See the complete [API routes reference](src/routes/README.md) for methods, paths, access requirements, request examples, and response formats.

## Run locally

1. Install a local MongoDB server or create a MongoDB Atlas database.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`, a random `JWT_SECRET` (32+ characters), and an admin email/password (12+ characters).
3. From this folder run:

```powershell
npm install
npm run dev
```

The server listens on `http://localhost:5000`. `GET /api/health` reports MongoDB connection status. The server exits on startup if MongoDB cannot connect. It creates or updates the configured admin account in the `admins` collection at startup; the password is stored as a bcrypt hash. The server does not seed demo marketplace records on startup.

## Authentication

`POST /api/auth/register` accepts `{ "fullName", "email", "password", "phone" }`; password must contain at least 8 characters. `POST /api/auth/login` accepts `{ "email", "password" }` and returns `{ "token", "user" }`. Admins use `POST /api/admin/login`, which returns `{ "token", "admin" }`; `GET /api/admin/me` checks the admin token. An authenticated admin can create another admin with `POST /api/admin/register` and `{ "fullName", "email", "password" }` (12+ character password). Send the admin token in `Authorization: Bearer <token>` for protected admin endpoints.

## Marketplace endpoints

- `GET /api/marketplace/services` — enabled services with approved providers.
- `GET /api/marketplace/reviews` — published reviews.
- `POST /api/marketplace/reviews` — submit a review for moderation. Body: `{ "customerName", "serviceId", "providerId", "rating", "comment" }`.
- `POST /api/provider-applications` — submit provider intro. Body follows the provider page fields: `{ "name", "phone", "email", "profile", "skills", "location", "price", "availability", "description" }`.

## Admin resource endpoints

All require an admin bearer token. Each resource supports `GET /api/<resource>`, `GET /api/<resource>/:id`, `POST /api/<resource>`, `PATCH` or `PUT /api/<resource>/:id`, and `DELETE /api/<resource>/:id`.

Resources: `providers`, `employees`, `customers`, `reviews`, `locations`, `content`, `settings`, `activityLogs`, `providerApplications`, and `newsletterSubscribers`. Admin credentials are managed through `/api/admin/login` and `/api/admin/me`, not the generic resource API. Resource responses use `{ "records": [...] }` for lists and `{ "record": {...} }` for one record. MongoDB `_id` is exposed as `id` (or service/provider slug when present).

The repository currently supplies persistence and APIs; the frontend's browser demo store and demo login remain separate until its UI is switched to call these endpoints. Google OAuth, password reset email delivery, and newsletter signup UI are not present as working frontend flows yet.
