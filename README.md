**Incubyte Assessment Project**  
# 🎟️ Event Ticket Booking System

A full-stack web application for discovering upcoming events, booking and cancelling tickets, and managing events and user roles, built with **React**, **Node.js**, **Express**, and **MongoDB**. The system features role-based access control (**User**, **Admin**, and **Master Admin**), JWT-based authentication, TDD-driven backend APIs with **Jest** and **Supertest**, and atomic seat availability management.

---

## 📸 Screenshots

### 🔐 Authentication

![Login](screenshots/login.png)

![Registration](screenshots/Signup.png)

---

### 🎫 User Dashboard

**Discover Events**

![User Dashboard](screenshots/UserDashboard.png)

**Event Details**

![Event Details](screenshots/eventDetails.png)

**My Bookings**

![Bookings](screenshots/bookings.png)

**Cancel Tickets**

![Cancel Tickets](screenshots/cancelTikits.png)

---


### 🧑‍💼 Admin Dashboard

![Admin Dashboard](screenshots/AdminDashboard.png)


![Create Events](screenshots/createEvents.png)

![Event Management](screenshots/eventManagemnts.png)

---

### 👑 Master Admin Dashboard

![Master Admin Dashboard](screenshots/MasteradminDashboard.png)

![User Management](screenshots/UserManagemnt.png)
![User Details](screenshots/UserDetials.png)
---

## ✨ Features

### 🔐 Role Permissions Overview

| Role | Implemented Capabilities |
|---|---|
| **User** (`user`) | Discover upcoming events, search and filter events, view event details, book tickets, view own bookings, and cancel eligible upcoming bookings |
| **Admin** (`admin`) | Create events, delete events (auto-cancelling confirmed bookings), add seats to events, view created events, and manage upcoming/completed event availability *(backend `PUT /api/events/:id` also supports updating events)* |
| **Master Admin** (`master_admin`) | View all registered users, search and filter users by role, inspect user activity statistics, and assign or change user roles (`user`, `admin`, `master_admin`) |

### 👤 Authentication
- User registration (`POST /api/auth/signup`) and login (`POST /api/auth/login`) with `react-hook-form` client-side validation
- Password hashing using `bcryptjs` and JWT token generation (`1h` expiration)
- Startup session verification via `GET /api/auth/me` and `AuthContext` state synchronization
- Axios request interceptor attaching `Authorization: Bearer <token>` on protected API calls
- Route protection using `ProtectedRoute` and `MasterAdminRoute` (`AdminRoute` component is also defined in `frontend/src/Pages/Routes/AdminRoute.jsx`)
- Catch-all `404 Not Found` page (`NotFound.jsx`)

### 🎟️ User Dashboard
- Displays all upcoming events sorted chronologically by date (`GET /api/events`)
- Event cards showing category, event name, venue, date/time, available seats, and price (`₹`)
- Search and filter panel (`GET /api/events/search`):
  - Search by event name
  - Filter by category (`concert`, `conference`, `sports`, `theatre`)
  - Filter by price range (`minPrice`, `maxPrice`) with validation
  - Clear filters and error retry controls
- *(Backend `/api/events/search` also supports `venue`, `startDate`, and `endDate` query filters)*

### 🎫 Ticket Booking
- Dedicated Event Details view (`/dashboard/Event/:id`) displaying event code, venue, date/time, ticket price, availability count, and `Upcoming` / `Expired` status
- Interactive booking modal with `+` / `−` quantity controls and live total amount calculation
- Disables booking when an event is sold out or has already started/expired
- Atomic seat reservation (`POST /api/events/:id/book`) preventing overbooking under concurrent requests, followed by a confirmation overlay and automatic redirect to `/bookings`

### 📋 My Bookings
- Displays logged-in user's bookings (`GET /api/bookings/me`) split into **Active Bookings** (confirmed upcoming events) and **Booking History** (cancelled or completed events)
- Ticket cards showing event details, quantity, total price (`₹`), booking date, short Booking ID, and status badge (`Confirmed`, `Completed`, `Cancelled`)
- Cancellation confirmation modal (`POST /api/bookings/:id/cancel`) for eligible upcoming confirmed bookings, restoring cancelled seats back to the event

### 🧑‍💼 Admin Panel
- Event Management workspace (`/events/manage`) fetching events created by the logged-in user (`GET /api/events/:id/eventsbyuser`)
- Summary cards for **Total Events**, **Upcoming Events**, and **Completed Events**
- Status filter tabs (`All Events`, `Upcoming`, `Completed`), status badges, and pagination (`10` events per page)
- **Create Event** modal (`POST /api/events`) with field validations
- **Add Seats** modal (`POST /api/events/:id/add-seats`) to increase `totalSeats` and `availableSeats`
- **Delete Event** confirmation modal (`DELETE /api/events/:id`) that cancels all `confirmed` bookings before removing the event
- Disables `Add Seats` and `Delete` actions for completed events in the UI
- *(Note: `PUT /api/events/:id` is implemented and tested on the backend; the frontend `updateEvent` helper in `frontend/src/services/event.js` is not yet wired to the UI)*

### 🛡️ Master Admin Panel
- Master Admin dashboard (`/master-admin`) protected by `MasterAdminRoute` and `MasterAdminMiddleware`
- Platform user summary cards (**Total Users**, **Normal Users**, **Admins**)
- Search users by name or email and filter by role (`all`, `user`, `admin`, `master_admin`)
- User Details page (`/master-admin/users/:id`) showing account metadata, activity counts (**Booked Events**, **Created Events**, **Cancelled Events**), and **Manage User Role** controls (`PUT /api/users/:id/role`)

---

## ⚙️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, React Router DOM 7, React Hook Form 7, Axios, CSS3 |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Auth | JWT (`jsonwebtoken`), `bcryptjs` |
| Testing & Linting | Jest 30, Supertest 7, Nodemon, Oxlint |
| Deployment | Localhost / GitHub |

---

## 📂 Project Structure

```
event-ticket-booking/
├── backend/
│   ├── src/
│   │   ├── Model/
│   │   │   ├── Booking.js
│   │   │   ├── Event.js
│   │   │   └── User.js
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── Booking.js
│   │   │   ├── authController.js
│   │   │   ├── eventController.js
│   │   │   └── user.js
│   │   ├── middleware/
│   │   │   ├── MasterAdminMiddleware.js
│   │   │   ├── adminMiddleware.js
│   │   │   └── authMiddleware.js
│   │   ├── routes/
│   │   │   ├── UserRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   └── eventRoutes.js
│   │   └── app.js
│   ├── test/
│   │   ├── app.test.js
│   │   ├── authController.test.js
│   │   ├── bookingController.test.js
│   │   ├── eventController.test.js
│   │   ├── server.js
│   │   └── user.test.js
│   ├── .env
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   ├── src/
│   │   ├── Components/
│   │   │   ├── Header.css
│   │   │   ├── Header.jsx
│   │   │   ├── Navbar.css
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.css
│   │   │   └── Sidebar.jsx
│   │   ├── Context/
│   │   │   └── AuthContext.jsx
│   │   ├── Pages/
│   │   │   ├── Admin/
│   │   │   │   ├── EventManagement.css
│   │   │   │   └── EventManagemnt.jsx
│   │   │   ├── Auth/
│   │   │   │   ├── Login.css
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── Signup.css
│   │   │   │   └── Signup.jsx
│   │   │   ├── MasterAdmin/
│   │   │   │   ├── MasterDashboard.css
│   │   │   │   ├── MasterDashboard.jsx
│   │   │   │   ├── UserDetails.css
│   │   │   │   └── UserDetails.jsx
│   │   │   ├── Routes/
│   │   │   │   ├── AdminRoute.jsx
│   │   │   │   ├── MasterAdminRoute.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │   ├── Users/
│   │   │   │   ├── Dashboard.css
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── EventDetails.css
│   │   │   │   ├── EventDetails.jsx
│   │   │   │   ├── MyBookings.css
│   │   │   │   └── MyBookings.jsx
│   │   │   ├── NotFound.css
│   │   │   └── NotFound.jsx
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── services/
│   │   │   ├── User.js
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── booking.js
│   │   │   └── event.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── README.md
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Getting Started

### Backend Setup

1. Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

2. Configure environment variables in `backend/.env`:
```env
PORT=5000
MONGO_URI=<your_mongodb_connection_string>
TEST_MONGO_URI=<your_test_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret_key>
```

3. Run the backend development server (or tests):
```bash
# Start development server with Nodemon
npm run dev

# Run backend test suite
npm test

# Run tests in watch mode
npm run test:watch
```

### Frontend Setup

1. Navigate to the frontend directory and install dependencies:
```bash
cd frontend
npm install
```

2. Ensure the backend server is running at `http://localhost:5000/api` (configured in `frontend/src/services/api.js`).

3. Start the Vite development server:
```bash
npm run dev
```

Additional frontend scripts in `frontend/package.json`:
```bash
# Production build
npm run build

# Lint source files with Oxlint
npm run lint

# Preview production build
npm run preview
```

---

## ✅ API Endpoints

### Authentication
- `POST /api/auth/signup` — Register a new user (`name`, `email`, `password`)
- `POST /api/auth/login` — Authenticate user and return a JWT token + user details
- `GET /api/auth/me` — Fetch the currently authenticated user *(Protected)*

### Events (Protected)
- `GET /api/events` — Fetch all upcoming events sorted by date ascending
- `GET /api/events/search?name=&venue=&category=&startDate=&endDate=&minPrice=&maxPrice=` — Search and filter upcoming events
- `GET /api/events/:id/event` — Fetch details for a single event
- `GET /api/events/:id/eventsbyuser` — Fetch events created by a specific user ID
- `POST /api/events` — Create a new event *(Admin only)*
- `PUT /api/events/:id` — Update event details *(Admin only)*
- `DELETE /api/events/:id` — Cancel confirmed bookings for the event and delete the event *(Admin only)*
- `POST /api/events/:id/add-seats` — Add seats to an event (`{ "seats": 50 }`) *(Admin only)*
- `POST /api/events/:id/book` — Book tickets for an event (`{ "tickets": 2 }`)

### Bookings (Protected)
- `GET /api/bookings/me` — Fetch the logged-in user's bookings populated with event details
- `POST /api/bookings/:id/cancel` — Cancel an eligible booking owned by the logged-in user and restore seats

### User Management (Protected)
- `GET /api/users` — List all registered users *(Master Admin only)*
- `GET /api/users/:id/user` — Fetch user profile with created events, confirmed bookings, and cancelled bookings counts
- `PUT /api/users/:id/role` — Update a user's role (`user`, `admin`, `master_admin`) *(Master Admin only)*

### Health Check
- `GET /test` — Returns `"app is work"` (`200 OK`)

---

## 📜 Business Rules

- **Unique Event Code:** `eventCode` is stored in uppercase and must be unique across all events; duplicates return `409 Conflict`.
- **Event Validation:** Events require a valid `category` (`concert`, `conference`, `sports`, `theatre`), non-negative `price`, positive integer `totalSeats` (`>= 1`), and a future `date`.
- **Ticket Count & Atomic Booking:** Ticket bookings require a whole number `>= 1`, cannot book past events, and use an atomic `findOneAndUpdate` check (`availableSeats >= tickets`) so concurrent requests cannot oversell seats.
- **Booking Snapshot:** Every confirmed booking records the `user`, `event`, `tickets`, `totalPrice` (`event.price * tickets`), `bookedAt`, and `status` (`confirmed` or `cancelled`).
- **Cancellation Rules:** Only the booking owner can cancel a booking, only while the booking status is `confirmed`, and only before the event date. Cancelling sets `status` to `cancelled` and restores `tickets` back to `availableSeats`.
- **Event Deletion Integrity:** Deleting an event marks all associated `confirmed` bookings as `cancelled` before deleting the event document.
- **Seat Adjustments:** Adding seats increments both `totalSeats` and `availableSeats`. Updating `totalSeats` via `PUT /api/events/:id` rejects values lower than already booked seats.
- **Role Enforcement:** Admin event mutation endpoints enforce `role === "admin"` (`adminMiddleware`), while Master Admin user list and role-assignment endpoints enforce `role === "master_admin"` (`MasterAdminMiddleware`).

---

## 🧪 Test Coverage

- Backend integration and API tests are written using **Jest** (`^30.5.2`) and **Supertest** (`^7.3.2`) against MongoDB (`TEST_MONGO_URI`).
- Run tests from `backend/`:
```bash
npm test
```
- Existing backend test suites in `backend/test/`:
  - `app.test.js` — Express app setup, `/test` endpoint, and `404` route/method handling
  - `authController.test.js` — Signup and login flows, required field validation, duplicate email rejection, and invalid credential handling
  - `eventController.test.js` — Event creation, upcoming event listing, multi-criteria search filters, updates, seat additions, event deletion (including booking cancellation), and role/auth checks
  - `bookingController.test.js` — Ticket booking, atomic seat validation, past-event guards, `GET /api/bookings/me`, booking cancellation ownership, duplicate cancellation rejection, and seat restoration
  - `user.test.js` — `GET /api/users` authentication and `master_admin` authorization checks
  - `server.js` — HTTP server listener test file
- **Pending / Missing Items for Submission:**
  - A saved test execution report is not yet attached in the repository.
  - No automated frontend unit/component tests are currently configured in `frontend/package.json`.

---

## 🧠 Project Highlights

- Clean modular backend separation (`Model`, `controllers`, `middleware`, `routes`, `config`)
- TDD-focused Git commit history across authentication, event CRUD, search, booking, and cancellation APIs
- Atomic MongoDB seat updates to prevent race-condition overbooking
- Three-tier role workflow (**User**, **Admin**, **Master Admin**) with dedicated dashboards and navigation
- Responsive React UI with `react-hook-form` validation, confirmation modals, and loading/empty/error states

---

## 🤖 My AI Usage

During the development of this Event Ticket Booking System, I used **ChatGPT** (and AI coding assistants) transparently as a productivity and learning partner:

- **API & Architecture Brainstorming:** Used ChatGPT to structure RESTful endpoints, Mongoose schemas (`User`, `Event`, `Booking`), and role-based middleware (`authMiddleware`, `adminMiddleware`, `MasterAdminMiddleware`).
- **TDD & Boilerplate Generation:** Used AI assistance to draft initial controller boilerplate and **Jest + Supertest** test cases for signup, login, event management, ticket booking, and cancellation, then manually reviewed, validated, and refined business rules and edge-case handling.
- **Frontend & Styling Support:** Leveraged AI to accelerate React page layouts, `react-hook-form` validation rules, CSS styling, and documentation drafting.
- **Reflection:** AI tools sped up repetitive setup and edge-case brainstorming while keeping the development workflow anchored in test-driven verification and manual debugging.

### Submission Requirements Note (`prompts/` & Remaining Gaps)
Per the Incubyte assessment guidelines, the complete, unedited AI chat history must be placed inside a `prompts/` directory at the root of the repository (raw tool exports such as `.md`, `.json`, `.jsonl`, `.txt`, or public share links — never summarized or fabricated).

The following submission items are currently **missing** from the repository and must be added before final submission:
1. `prompts/` directory containing complete, unedited AI conversation exports.
2. Application screenshots referenced in the **Screenshots** section.
3. A test execution report showing the passing test suite results.

---

## 📌 Final Commit Message

```bash
git commit -m "docs: add comprehensive README for Event Ticket Booking System

- Documented User, Admin, and Master Admin roles and permissions
- Added setup instructions, environment variables, and Express API endpoints
- Documented Mongoose business rules, Jest/Supertest test suites, and AI usage
- Highlighted missing submission items (screenshots, test report, prompts/)

Co-authored-by: ChatGPT <chatgpt@users.noreply.github.com>"
```

---

## 👤 Author

**Satish Patel**

MCA Student - Gujarat University, Department of Computer Science

**Professional Details:**  
Currently working as a **Web Developer at Ishitva Robotics Systems**.

Email: patelshatish253@gmail.com  
GitHub: [github.com/patelsatish25](https://github.com/patelsatish25)

Co-authored-by: ChatGPT <chatgpt@satish.noreply.github.com>

Submitted as part of the **Incubyte Assessment – AI Kata TDD Project**.
