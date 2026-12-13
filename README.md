# **Incubyte Assessment Project**

# 🎟️ Event Ticket Booking System

A full-stack web application for discovering events and booking tickets, built with **React, Node.js, Express, and MongoDB**. The system includes user and admin dashboards, JWT-based authentication, event management, ticket booking, booking history, and TDD-based development.

---

## 📸 Screenshots

Add your application screenshots inside the `screenshots/` folder.

![Login](screenshots/login.png)

![Registration](screenshots/registration.png)

![Discover Events](screenshots/discover-events.png)

![Event Details](screenshots/event-details.png)

![My Bookings](screenshots/my-bookings.png)

![Booking History](screenshots/booking-history.png)

![Admin Event Management](screenshots/event-management.png)

![Create Event](screenshots/create-event.png)

![Add Seats](screenshots/add-seats.png)

![Event Status Management](screenshots/event-status.png)

---

## ✨ Features

### 👤 Authentication & User Roles

- User registration and login.
- JWT-based authentication.
- Protected routes and API endpoints.
- Session synchronization using `/api/auth/me`.
- Role-based access control with three roles:
  - User
  - Admin
  - Master Admin

### 🔑 Role-Based Permissions

| Role | Permissions |
|---|---|
| **User** | Discover upcoming events, search and filter events, book tickets, view own bookings, and cancel eligible bookings. |
| **Admin** | Create events, delete events, and update event seat availability. |
| **Master Admin** | Manage user roles by assigning or changing user permissions and roles. |

### 🧑‍💼 Admin Panel

- Create new events with form validation.
- View and manage created events.
- Delete events.
- Add seats to upcoming events.
- View total, upcoming, and completed event counts.
- Filter events by All, Upcoming, and Completed.
- Display event status badges.
- Disable Add Seats and Delete actions for completed events.
- Pagination with 10 events per page.

### 👑 Master Admin

- View and manage user roles.
- Assign Admin or User roles.
- Change existing user roles.
- Manage role-based access permissions.

### 🎫 User Dashboard
- Display all upcoming events by default.
- View event details, venue, date, ticket price, and available seats.
- Search events by name.
- Filter events by category.
- Price range filtering using API.
- Multiple filters applied together.
- Responsive event listing.

### 🎟️ Ticket Booking
- Book tickets with quantity selection.
- Validate ticket quantity.
- Prevent booking of past events.
- Prevent booking when requested tickets exceed available seats.
- Automatically decrease available seats after successful booking.
- Calculate total ticket price.
- Save booking details in MongoDB.

### 🧾 My Bookings
- Display only the logged-in user's bookings.
- Show Active Bookings and Booking History.
- Cancel tickets before the event starts.
- Restore available seats after cancellation.
- Display booking statuses:
  - Confirmed
  - Completed
  - Cancelled
- Custom cancellation confirmation modal.

### 🧑‍💼 Admin Panel
- Create new events with form validation.
- View all created events.
- Add seats to upcoming events.
- Delete upcoming events.
- Display total, upcoming, and completed event counts.
- Filter events by All, Upcoming, and Completed.
- Display event status badges.
- Disable Add Seats and Delete actions for completed events.
- Pagination with 10 events per page.

---

## ⚙️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, HTML5, CSS3 |
| Build Tool | Vite |
| Routing | React Router DOM |
| Forms | React Hook Form |
| HTTP Client | Axios |
| State Management | React Context API |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Testing | Jest, Supertest |
| Deployment | Localhost / GitHub |

---

## 📂 Project Structure

```text
event-ticket-booking/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── Model/
│   │   ├── routes/
│   │   └── server.js
│   │
│   ├── test/
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   ├── Context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── package-lock.json
│
├── prompts/
├── screenshots/
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

Create a `.env` file inside the backend directory:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/event_ticket_booking
JWT_SECRET=your_secret_key
```

For testing, configure a separate test database if required:

```env
TEST_MONGO_URI=mongodb://127.0.0.1:27017/event_ticket_booking_test
```

Backend server:

```text
http://localhost:5000
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure the API URL in the frontend `.env` file according to your Axios configuration:

```env
VITE_API_URL=http://localhost:5000/api
```

Open the local URL displayed by Vite in your terminal.

---

## ✅ API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Events (Protected)

- `GET /api/events` – Get all upcoming events.
- `GET /api/events/search` – Search and filter events.
- `POST /api/events` – Create a new event (Admin only).
- `PUT /api/events/:id` – Update event details (Admin only).
- `DELETE /api/events/:id` – Delete an event (Admin only).
- `POST /api/events/:id/add-seats` – Add seats (Admin only).
- `POST /api/events/:id/book` – Book event tickets.

### Bookings (Protected)

- `GET /api/bookings/me` – Get logged-in user's bookings.
- `POST /api/bookings/:id/cancel` – Cancel a booking.

### Example Booking Request

```json
{
  "tickets": 2
}
```

### Example Add Seats Request

```json
{
  "seats": 50
}
```

### Example Event Search

```text
/api/events/search?name=music&category=concert&minPrice=100&maxPrice=1000
```

---

## 🧪 Test Coverage

- Backend API testing using **Jest and Supertest**.
- Authentication and authorization testing.
- Event creation and validation testing.
- Event search and filtering testing.
- Ticket booking and seat availability testing.
- Booking cancellation testing.
- Error handling and validation testing.

Run tests:

```bash
cd backend
npm test
```

Add the actual test results after running the test suite.

---

## 🧠 Project Highlights

- Full-stack event booking application.
- MVC-based backend architecture.
- JWT-based authentication and protected APIs.
- Atomic seat updates during ticket booking.
- Event search with multiple filters.
- Active and completed event management.
- User-specific booking history.
- Responsive UI with reusable React components.
- Custom 404 Not Found page.
- Git-based version control.
- TDD-oriented backend development.

---

## 🤖 My AI Usage

### AI Tool Used

**ChatGPT**

### How I Used AI

- Discussed backend MVC architecture and API development.
- Assisted with JWT authentication and middleware.
- Debugged Node.js, Express, and MongoDB issues.
- Discussed Jest and Supertest test cases.
- Assisted with React components and React Router.
- Improved event search, filtering, and booking functionality.
- Debugged frontend and backend API integration.
- Improved UI design and responsive layouts.
- Assisted with README documentation and Git commit messages.

### My Reflection

I used ChatGPT as a supporting development tool during this assessment. It helped me understand errors, explore possible solutions, and improve development speed.

I reviewed and adapted the suggested code according to my project requirements and existing architecture. I also focused on understanding the implementation so I can explain the functionality and technical decisions during the interview.

### AI Prompt History

As required by the assessment, the complete AI conversation history is included in the `prompts/` directory.

```text
prompts/
├── chatgpt-session-1.md
├── chatgpt-session-2.md
└── ...
```

Original conversation exports should be included without summarizing or modifying their content. Credentials and personal information may be redacted.

---

## 📌 Final Commit Message

```bash
git commit -m "feat: complete Event Ticket Booking System

- Implemented user registration and JWT authentication
- Added event discovery and event search filters
- Implemented ticket booking and seat availability management
- Added My Bookings and booking cancellation
- Added admin event management and seat management
- Added upcoming and completed event status filters
- Added 404 Not Found page and session synchronization
- Improved frontend UI and backend error handling

Co-authored-by: ChatGPT <AI@users.noreply.github.com>"
```

---

## 👤 Author

**Satish Patel**

MCA – Gujarat University, Department of Computer Science

GitHub: [github.com/patelsatish25](https://github.com/patelsatish25)

Submitted as part of the **Incubyte Assessment – TDD Kata Project**.

---

**Note:** Add your actual screenshots and test results before submission. Ensure the folder structure and environment variables match your final repository.
