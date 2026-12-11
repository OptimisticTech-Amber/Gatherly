# Gatherly — Event Management & Registration Platform

Discover and create amazing events.

Gatherly is a full-stack event management and registration platform that enables organizations to create, customize, publish, and manage events through a centralized dashboard. It provides customizable event landing pages, dynamic registration forms, free ticket categories, and participant management.

Organizations can manage their events independently, while attendees can explore published events and register through publicly accessible event pages.

---

## ✨ Features

### 🏢 Organization Management
- Organization registration and login.
- Secure authentication using JWT.
- Access and refresh token-based session management.
- Organization-specific event management.
- Protected routes and ownership-based authorization.

### 📊 Dashboard
- Overview of total events.
- Published and draft event statistics.
- Registration statistics.
- Upcoming and past events.
- Recent registration activity.

### 📅 Event Management
- Create, update, and delete events.
- Configure event name, description, category, date, and time.
- Support for online and offline events.
- Add venue and organizer information.
- Upload event banners and logos.
- Publish and unpublish events.
- Open and close registrations.
- Generate unique public event URLs.

### 🎨 Landing Page Builder
- Customize event landing pages.
- Multiple landing page templates.
- Configure primary and background colors.
- Select font families.
- Add, edit, and delete page sections.
- Reorder sections.
- Show or hide individual sections.
- Preview event pages before publishing.

**Supported sections:**
- Hero
- About
- Schedule
- Speakers
- Sponsors
- Venue
- FAQs
- Contact

### 📝 Dynamic Registration Form Builder
- Create custom registration fields.
- Mark fields as required or optional.
- Add, edit, and remove fields.
- Configure dropdown, radio, and checkbox options.
- Control registration form field order.

**Supported field types:**
- Text
- Textarea
- Email
- Phone
- Number
- Dropdown
- Radio
- Checkbox
- Date

### 🎟️ Ticket Management
- Create multiple free ticket categories.
- Configure ticket quantities.
- Track sold and remaining tickets.
- Prevent registrations beyond available capacity.
- Activate and deactivate ticket categories.
- Validate ticket availability during registration.

### 🌐 Public Event Pages
- Publicly accessible event landing pages.
- Display event information and customized sections.
- Show available ticket categories.
- Dynamic registration forms.
- Display registration availability.
- Prevent registration when events are closed or full.

### 👥 Registration Management
- Register for published events.
- Generate unique registration records.
- Store dynamic registration answers.
- Prevent duplicate registrations using event and email validation.
- Send registration confirmation emails.
- View and manage participants.
- Search and export registration data.
- Cancel registrations.

### ☁️ Image Uploads & Email Notifications
- Cloudinary integration for image storage.
- Multer-based image upload handling.
- Nodemailer integration for email notifications.
- Registration confirmation emails.

---

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Forms | React Hook Form, Zod |
| State Management | Zustand |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Backend Language | JavaScript (ES Modules) |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Image Storage | Cloudinary, Multer |
| Email | Nodemailer |
| Validation | Zod |
| Icons | Lucide React |

---

## 🏗️ Architecture

Gatherly follows a separate frontend and backend architecture.

```text
                  ┌──────────────────────┐
                  │       Frontend       │
                  │                      │
                  │    Next.js + React   │
                  │    TypeScript        │
                  └──────────┬───────────┘
                             │
                         REST API
                             │
                  ┌──────────▼───────────┐
                  │       Backend        │
                  │                      │
                  │    Node.js           │
                  │    Express.js        │
                  └──────────┬───────────┘
                             │
                  ┌──────────▼───────────┐
                  │   Application Layer  │
                  │                      │
                  │  Routes              │
                  │  Controllers         │
                  │  Services            │
                  │  Validation          │
                  └──────────┬───────────┘
                             │
                  ┌──────────▼───────────┐
                  │       Prisma         │
                  │         ORM          │
                  └──────────┬───────────┘
                             │
                  ┌──────────▼───────────┐
                  │     PostgreSQL       │
                  └──────────────────────┘
```

### Backend Request Flow

```text
Client Request
      │
      ▼
Express Middleware
      │
      ▼
Authentication
      │
      ▼
Route
      │
      ▼
Controller
      │
      ▼
Validation
      │
      ▼
Service Layer
      │
      ▼
Prisma ORM
      │
      ▼
PostgreSQL
      │
      ▼
JSON Response
```

---

## 📁 Project Structure

```text
gatherly/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/
│   │   │   ├── (dashboard)/
│   │   │   └── (public)/
│   │   │
│   │   ├── components/
│   │   ├── services/
│   │   ├── schemas/
│   │   ├── stores/
│   │   ├── hooks/
│   │   ├── types/
│   │   └── lib/
│   │
│   ├── .env.local
│   └── package.json
│
├── server/
│   ├── prisma/
│   │   └── schema.prisma
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── events/
│   │   │   ├── landing-pages/
│   │   │   ├── registration-fields/
│   │   │   ├── ticket-categories/
│   │   │   ├── public-events/
│   │   │   ├── registrations/
│   │   │   ├── dashboard/
│   │   │   └── uploads/
│   │   │
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env
│   └── package.json
│
├── .gitignore
├── README.md
└── package.json
```

---

## ⚙️ Getting Started

Follow these instructions to run Gatherly locally.

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git
- A Cloudinary account
- A Gmail account with an App Password (for SMTP email)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd gatherly
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
NODE_ENV=development

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/gatherly"

CLIENT_URL=http://localhost:3000

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_DAYS=7

# Cloudinary
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-google-app-password

EMAIL_FROM="Gatherly <your-email@gmail.com>"
```

Replace the placeholder values with your actual credentials.

**Important:** Never commit your `.env` file or expose your API secrets.

### 4. Set Up the Database

Create a PostgreSQL database named `gatherly`.

Run Prisma migrations:

```bash
npx prisma migrate dev --name init
```

Generate Prisma Client:

```bash
npx prisma generate
```

Optionally, open Prisma Studio:

```bash
npx prisma studio
```

### 5. Start the Backend

```bash
npm run dev
```

The backend will run at:

```text
http://localhost:5000
```

### 6. Install Frontend Dependencies

Open another terminal:

```bash
cd client
npm install
```

### 7. Configure Frontend Environment Variables

Create `.env.local` inside the `client` directory.

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

### 8. Start the Frontend

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Gatherly should now be running locally.

---

## 🔌 API Overview

The backend exposes RESTful API endpoints under:

```text
/api/v1
```

| Module | Method | Endpoint | Description |
|---|---|---|---|
| Auth | POST | `/auth/register` | Register organization |
| Auth | POST | `/auth/login` | Organization login |
| Auth | POST | `/auth/refresh` | Refresh access token |
| Auth | POST | `/auth/logout` | Logout |
| Auth | GET | `/auth/me` | Get current organization |
| Events | GET | `/events` | Get organization events |
| Events | POST | `/events` | Create event |
| Events | GET | `/events/:id` | Get event details |
| Events | PATCH | `/events/:id` | Update event |
| Events | PATCH | `/events/:id/publish` | Publish event |
| Events | PATCH | `/events/:id/close` | Close registrations |
| Events | PATCH | `/events/:id/open` | Open registrations |
| Events | DELETE | `/events/:id` | Delete event |
| Landing Pages | GET | `/events/:eventId/landing-page` | Get landing page |
| Tickets | GET | `/events/:eventId/tickets` | Get ticket categories |
| Public Events | GET | `/public/events/:slug` | Get public event |
| Registrations | POST | `/public/events/:slug/register` | Register for event |
| Dashboard | GET | `/dashboard/overview` | Dashboard statistics |
| Uploads | POST | `/uploads/image` | Upload image |

Additional endpoints are available for landing page sections, registration fields, ticket categories, and participant management.

---

## 🔐 Security & Data Integrity

Gatherly incorporates several security and data consistency practices:

- JWT-based authentication.
- HttpOnly refresh-token cookies.
- Hashed refresh tokens stored in the database.
- Password hashing using bcrypt.
- Organization-level resource ownership checks.
- Protected API routes.
- Input validation using Zod.
- HTTP security headers using Helmet.
- API rate limiting.
- CORS configuration.
- Database transactions for registration operations.
- Ticket availability and event capacity validation.
- Duplicate registration prevention.

---

## 🔄 How Gatherly Works

### Organization Workflow

1. An organization creates an account.
2. The organization logs in and accesses its dashboard.
3. It creates an event and configures its details.
4. It customizes the event landing page.
5. It creates registration fields and ticket categories.
6. It previews the landing page.
7. It publishes the event.
8. Gatherly provides a public event URL.
9. The organization shares the URL with attendees.
10. The organization manages registrations from its dashboard.

### Attendee Workflow

1. An attendee opens a public event URL.
2. The attendee explores event details.
3. The attendee selects an available ticket category.
4. The attendee completes the registration form.
5. Gatherly validates the submitted information and availability.
6. The registration is saved.
7. The attendee receives a confirmation email.

---

## 🗄️ Database Design

Gatherly uses PostgreSQL with Prisma ORM.

Core database models include:

| Model | Purpose |
|---|---|
| Organization | Stores organization accounts |
| Session | Manages refresh-token sessions |
| Event | Stores event information |
| LandingPage | Stores landing page configuration |
| PageSection | Stores customizable landing page sections |
| RegistrationField | Stores dynamic registration form fields |
| TicketCategory | Stores ticket categories and quantities |
| Registration | Stores attendee registrations |
| RegistrationAnswer | Stores custom form responses |

The database uses relational constraints and transactions to maintain data integrity.

---

## 🚀 Future Improvements

Potential improvements for future versions:

- QR-code-based event tickets.
- Automated event reminders.
- Drag-and-drop landing page editor.
- Additional landing page templates.
- Advanced registration analytics.
- Bulk email notifications.
- Attendee check-in system.
- Calendar integration.
- Event discovery and filtering.
- Deployment with production monitoring.

---

## 👨‍💻 Author

**Amber Khan**

Full Stack Developer

Interested in building scalable web applications, backend systems, and real-time applications.

- GitHub: https://github.com/OptimisticTech-Amber
- Project: [Gatherly Repository](https://github.com/OptimisticTech-Amber/Gatherly)

---

## 📄 License

This project was developed as a full-stack application and hiring assignment project.

Add an appropriate license before distributing or reusing the source code.

---

**Built with ❤️ using Next.js, Node.js, Express.js, and PostgreSQL.**
