# EN2H Booking Platform API

A RESTful Booking Platform API for managing services and customer bookings, built with NestJS, TypeScript, TypeORM, PostgreSQL, and JWT authentication.

## Project Overview

This API provides:

- JWT authentication with register, login, and refresh token rotation
- Authenticated service management with create, read, update, and soft delete
- Public booking creation for customers
- Authenticated booking management with status workflow
- Business rules for active services, future dates, duplicate slots, and status transitions
- Swagger/OpenAPI documentation
- PostgreSQL migrations
- Docker support
- Unit tests for core service rules

## Tech Stack

- Framework: NestJS
- Language: TypeScript
- Database: PostgreSQL
- ORM: TypeORM
- Authentication: Passport JWT
- Documentation: Swagger/OpenAPI
- Validation: class-validator and class-transformer
- Testing: Jest
- Containerization: Docker and Docker Compose

## Installation Steps

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env
   ```

3. Update `.env` with your PostgreSQL credentials.

4. Create the database:

   ```bash
   createdb en2h_booking
   ```

## Environment Variables

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=en2h_booking
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
```

## Database Setup

Run the initial migration:

```bash
npm run db:migrate
```

Optional seed data:

```bash
npm run db:seed
```

Generate a future migration after entity changes:

```bash
npm run db:migrate:generate -- -n MigrationName
```

## Running the Application

### Scenario 1: Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Database:** Ensure you have a local PostgreSQL instance running and the `.env` file is configured with the correct credentials. Run the migrations:
   ```bash
   npm run db:migrate
   ```

3. **Start the server:**
   - Development mode:
     ```bash
     npm run start:dev
     ```
   - Production mode:
     ```bash
     npm run build
     npm run start:prod
     ```

### Scenario 2: Running with Docker

Docker simplifies the setup by spinning up both the application and the PostgreSQL database in containers.

1. **Start the containers:**
   ```bash
   docker-compose up -d
   ```
   *(Note: The database migrations should automatically run when the app container starts, based on your docker-compose configuration. Otherwise, you can run them manually inside the container.)*

2. **Stop the containers:**
   ```bash
   docker-compose down
   ```
## API Documentation

Swagger UI is available at:

```text
http://localhost:3000/api/docs
```

## API Summary

### Authentication

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a user |
| POST | `/auth/login` | Public | Login and receive access/refresh tokens |
| POST | `/auth/refresh` | Public | Rotate refresh token and receive new tokens |

### Services

All service routes require `Authorization: Bearer <access_token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/services` | Create service |
| GET | `/services` | List active services |
| GET | `/services?includeInactive=true` | List all non-deleted services |
| GET | `/services/:id` | Get service by ID |
| PATCH | `/services/:id` | Update service |
| DELETE | `/services/:id` | Soft delete service |

### Bookings

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/bookings` | Public | Create booking |
| GET | `/bookings` | Required | List bookings |
| GET | `/bookings?status=PENDING&page=1&limit=10&search=john` | Required | Filter/search/paginate bookings |
| GET | `/bookings/:id` | Required | Get booking by ID |
| PATCH | `/bookings/:id/status` | Required | Update booking status |
| DELETE | `/bookings/:id` | Required | Cancel booking |

## Business Rules

- A booking must belong to an existing active service.
- Booking dates cannot be in the past.
- Duplicate bookings for the same service, date, and time are rejected.
- Customers can create bookings without authentication.
- Only authenticated users can manage services and bookings.
- Valid status transitions are:
  - `PENDING` to `CONFIRMED` or `CANCELLED`
  - `CONFIRMED` to `COMPLETED` or `CANCELLED`
  - `CANCELLED` and `COMPLETED` are terminal states

## Testing

Run unit tests:

```bash
npm test
```

Run e2e tests:

```bash
npm run test:e2e
```

The e2e suite expects a configured PostgreSQL database because it loads the full application module.

## Assumptions Made

1. Booking creation is public, while booking listing and management are authenticated.
2. All authenticated users can manage services and bookings because no roles were required.
3. `bookingTime` uses `HH:mm` 24-hour format.
4. Service deletion is soft delete to preserve booking history.
5. PostgreSQL is the primary supported database.
6. Refresh tokens are rotated and stored as bcrypt hashes.

## Future Improvements

- Role-based access control for admin and staff users
- Email notifications for booking creation and status changes
- Rate limiting on public booking and auth endpoints
- Calendar integration for availability checks
- Audit log for booking status changes
- Payment integration for paid services
- CI workflow for lint, test, and build checks

## Submission Notes

This repository includes:

- `.env.example`
- Database migration files in `src/database/migrations`
- Swagger documentation at `/api/docs`
- Dockerfile and `docker-compose.yml`
- Unit tests for core business rules
