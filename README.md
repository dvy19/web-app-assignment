# Event Management Platform – Backend

Backend for an event management platform that enables organizers to create and manage events, configure ticket categories, build dynamic registration forms, and manage attendee bookings.

Built with **Node.js, Express.js, MongoDB, and Mongoose**, the backend provides RESTful APIs for event management, authentication, ticket booking, and organizer operations.

## 🚀 Features

### 1. Authentication & Authorization
- Organizer authentication and authorization using JWT.
- Protected API routes through authentication middleware.
- saving tokens in cookies
  
### 2. Event Management
- Create and manage events.
- Support for online and offline events.
- Manage event banners, descriptions, schedules, and venues.
- Event categorization and status management.
- Generate unique event slugs/url for public event pages.

### 3. Ticket Management
- Create multiple ticket categories for an event.
- Configure ticket quantities and availability.
- Track remaining tickets
- Manage ticket bookings and registration status.

### 4. Dynamic Form Builder
- Create customizable registration forms for individual events.
- Configure dynamic input fields.
- Support different field types, including text inputs, dropdowns, and checkboxes.
- Store attendee registration responses dynamically.
- Associate registration forms with their respective events.

### 5. Event Landing Pages
- Create customizable landing pages for events.
- Manage event-specific landing page content.
- Support dynamic event information through unique URLs/slugs.

### 6. Organizer Dashboard & Analytics
- Maintain separate event statistics for each organizer.
- Track:
  - Total Events
  - Upcoming Events
  - Live Events
  - Past Events
- Use MongoDB atomic update operations to maintain statistics.

### 7. Email Notifications
- Transactional email integration using Brevo.
- Send event-related notifications and booking confirmations.
- Reusable email service for backend controllers.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | ODM and schema management |
| JWT | Authentication |
| Brevo | Transactional emails |
| JavaScript | Backend development |

## 📁 Project Structure

```text
backend/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── eventController.js
│   └── authController.js
│
├── middleware/
│   └── authMiddleware.js
    └── upload.js
│
├── models/
│   ├── Event.js
    ├── organizer.js
│
├── routes/
│   ├── eventRoutes.js
│   └── authRoutes.js
│
├── services/
│   └── emailService.js
│
├── .env
├── .gitignore
├── package.json
└── server.js
```

*Adjust the folder structure to match the actual repository.*

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/dvy19/web-app-assignment
cd backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
```

### 4. Start the development server

```bash
npm run dev
```

Or start normally:

```bash
npm start
```

## 🔄 Application Workflow

1. An organizer registers and authenticates.
2. The organizer creates an event with its details and ticket categories.
3. The organizer configures a dynamic registration form.
4. An event landing page is created and made available to attendees.
5. Attendees select a ticket category and quantity.
6. Registration details are submitted through the dynamic form.
7. The backend validates and processes the booking.
8. Booking information is stored in MongoDB.
9. Email notifications are triggered through Brevo.
10. Organizer dashboard statistics are maintained independently.



## 👩‍💻 Author

**Divya Dixit**

B.Tech Computer Science & Engineering

Interested in Backend Development, Full-Stack Engineering, and Scalable Software Systems.

---

