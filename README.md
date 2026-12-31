# 🚀 DevAssess — Developer Assessment Platform

<p align="center">
  <strong>A Full-Stack Technical Assessment & Evaluation Platform</strong>
  <br />
  Create assessments, evaluate developers, track performance, and simplify technical recruitment.
</p>

<p align="center">
  <a href="https://devassess-frontend.vercel.app/">Live Demo</a> •
  <a href="https://github.com/Sumaiya1044/Developer-Assessment-Platform">Frontend Repository</a> •
  <a href="https://github.com/Sumaiya1044/DevAssess-Backend">Backend Repository</a> •
  <a href="https://go.postman.co/collection/50601284-7bac9b0f-23c8-433a-9f98-150657be47e3?source=collection_link">API Collection</a>
</p>

---

## 📌 About The Project

**DevAssess** is a full-stack developer assessment platform designed to streamline technical recruitment and candidate evaluation.

It provides a centralized environment where companies can create and publish technical assessments, invite candidates, evaluate submissions, and monitor candidate performance.

Candidates can discover available assessments, accept invitations, complete timed tests, submit answers, and track their results through a dedicated dashboard.

Administrators can manage users, companies, assessments, and platform analytics.

The platform includes role-based dashboards, JWT authentication, assessment management, submission tracking, anti-cheating activity monitoring, and bKash Sandbox payment integration.

## 🌐 Live Demo & Project Links

| Resource | Link |
|---|---|
| 🚀 Live Frontend | [DevAssess Website](https://devassess-frontend.vercel.app/) |
| ⚙️ Live Backend API | [Render Backend](https://devassess-backend.onrender.com) |
| 💻 Frontend GitHub | [Developer-Assessment-Platform](https://github.com/Sumaiya1044/Developer-Assessment-Platform) |
| 🔧 Backend GitHub | [DevAssess-Backend](https://github.com/Sumaiya1044/DevAssess-Backend) |
| 📚 API Collection | [Postman Collection](https://go.postman.co/collection/50601284-7bac9b0f-23c8-433a-9f98-150657be47e3?source=collection_link) |

---

## ✨ Core Features

### 👑 Admin Dashboard

- Admin authentication and protected dashboard
- View platform statistics
- Manage registered users
- Manage companies and candidates
- View and manage assessments
- Monitor assessment statistics
- View reports and analytics
- Role-based access control

### 🏢 Company Dashboard

- Company registration and authentication
- Company dashboard with statistics
- Create and manage assessments
- Edit assessment details
- Add and manage questions
- Publish assessments
- Configure duration and passing marks
- Configure maximum attempts
- Set assessment pricing
- Invite candidates
- Track invitation status
- Monitor candidate attempts
- View assessment results
- Monitor candidate performance
- View cheating activity logs

### 👨‍💻 Candidate Dashboard

- Candidate registration and login
- Browse available assessments
- View received invitations
- Accept assessment invitations
- View assessment details
- Start timed assessments
- Attempt MCQ questions
- Answer written questions
- Submit coding answers
- Track assessment time
- Submit assessment attempts
- View submission history
- View assessment results
- Track scores and pass/fail status
- View assessment history
- Receive browser tab-switch warnings

---

## 📝 Assessment Management

Companies can create technical assessments and assign different types of questions.

### Supported Question Types

- **MCQ Questions** — Multiple-choice questions
- **Coding Questions** — Programming and coding challenges
- **Written Questions** — Descriptive answers

### Assessment Configuration

- Assessment title and description
- Assessment duration
- Passing marks
- Maximum attempts
- Assessment pricing
- Question assignment
- Individual question marks

### Assessment Workflow

```text
Company Dashboard
       |
       v
Create Assessment
       |
       v
Add Questions
       |
       v
Configure Assessment
       |
       v
Publish Assessment
       |
       v
Invite Candidates
       |
       v
Candidate Accepts Invitation
       |
       v
Start Assessment
       |
       v
Submit Answers
       |
       v
View Assessment Results
```

---

## ⏱️ Timed Assessment & Attempt Tracking

DevAssess provides a timed assessment environment for candidates.

- Start assessment attempts
- Track attempt status
- Record assessment start and submission
- Handle assessment expiration
- Support multiple attempts according to assessment settings
- Track candidate submissions
- Calculate assessment scores
- Determine pass/fail status
- Maintain assessment history

### Attempt Status

| Status | Description |
|---|---|
| `NOT_STARTED` | Assessment has not started |
| `IN_PROGRESS` | Candidate is attempting the assessment |
| `SUBMITTED` | Assessment has been submitted |
| `EXPIRED` | Assessment attempt has expired |

---

## 🛡️ Anti-Cheating & Activity Monitoring

DevAssess includes browser tab-switch detection to support assessment integrity.

- Detect browser tab visibility changes
- Display warnings when candidates switch tabs
- Record tab-switch activity
- Store activity in backend audit logs
- Associate activity with assessment attempts
- Allow companies to monitor candidate activity

---

## 💳 Payment Integration

DevAssess integrates the **bKash Sandbox API** for paid assessments.

### Payment Features

- Paid assessment support
- Payment initiation
- bKash payment gateway integration
- Payment execution
- Payment verification
- Transaction tracking
- Payment status management
- Backend payment callback handling
- Restrict paid assessment attempts until successful payment

### Payment Workflow

```text
Candidate
    |
    v
Select Paid Assessment
    |
    v
Initiate Payment
    |
    v
bKash Sandbox
    |
    v
Complete Payment
    |
    v
Backend Verification
    |
    v
Payment Successful
    |
    v
Start Assessment
```

> **Note:** The current payment integration uses the bKash Sandbox environment.

---

## 🔐 Authentication & Authorization

DevAssess uses JWT-based authentication with role-based access control.

### User Roles

| Role | Access |
|---|---|
| `ADMIN` | Platform management |
| `COMPANY` | Assessment and candidate management |
| `CANDIDATE` | Assessment participation and results |

### Authentication Features

- User registration and login
- Google authentication integration
- JWT access tokens
- Refresh token management
- Password hashing with bcrypt
- Protected API routes
- Role-based authorization
- Secure logout

### Role-Based Dashboards

| Role | Dashboard Route |
|---|---|
| Admin | `/admin/dashboard` |
| Company | `/company/dashboard` |
| Candidate | `/candidate/dashboard` |

---

## 📊 Dashboard Structure

### Admin

```text
Admin Dashboard
├── Users Management
├── Companies Management
├── Assessments Management
├── Reports & Analytics
└── Logout
```

### Company

```text
Company Dashboard
├── Overview
├── Create Assessment
├── Manage Questions
├── Publish Assessment
├── Invite Candidates
├── Assessment Results
├── Cheating Activities
└── Logout
```

### Candidate

```text
Candidate Dashboard
├── Available Assessments
├── My Invitations
├── My Submissions
├── My Results
├── Assessment History
└── Logout
```

---

## 🛠️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| Next.js 16 | React framework |
| React 19 | UI development |
| TypeScript | Type safety |
| Tailwind CSS 4 | Styling |
| Axios | API requests |
| Zustand | State management |
| React Hook Form | Form management |
| Zod | Schema validation |
| ESLint | Code quality |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Runtime environment |
| Express.js 5 | REST API framework |
| TypeScript | Type safety |
| PostgreSQL | Relational database |
| Prisma ORM | Database management |
| JWT | Authentication |
| bcrypt | Password hashing |
| Zod | Request validation |
| Redis | Caching |
| Google Auth Library | Google authentication |
| Helmet | HTTP security |
| CORS | Cross-origin resource sharing |
| express-rate-limit | API rate limiting |
| Axios | HTTP requests |
| dotenv | Environment configuration |

### Payment Gateway

- bKash Sandbox API

### Deployment & Development Tools

- Git & GitHub
- Vercel
- Render
- PostgreSQL
- Redis
- Postman

---

## 🏗️ System Architecture

```text
                  USERS
                    |
                    v
             NEXT.JS FRONTEND
          React + TypeScript
                    |
                    v
                REST API
                    |
                    v
            EXPRESS BACKEND
                    |
          ---------------------
          |         |         |
          v         v         v
      PostgreSQL  Redis    bKash
          |
          v
       Prisma ORM
```

The frontend communicates with the backend through REST APIs. The backend handles authentication, authorization, assessment operations, submissions, database queries, and payment verification.

---

## 🔗 API Integration

The frontend connects to the backend using REST API endpoints.

### Main API Modules

| Module | API Endpoint |
|---|---|
| Authentication | `/api/v1/auth` |
| Assessments | `/api/v1/assessments` |
| Companies | `/api/v1/companies` |
| Problems | `/api/v1/problems` |
| Invitations | `/api/v1/invitations` |
| Attempts | `/api/v1/attempts` |
| Submissions | `/api/v1/submissions` |
| Results | `/api/v1/results` |
| Audit Logs | `/api/v1/audit-logs` |
| Payments | `/api/v1/payments` |

**Backend Base URL:**

`https://devassess-backend.onrender.com`

**Postman API Collection:** [Explore API Requests](https://go.postman.co/collection/50601284-7bac9b0f-23c8-433a-9f98-150657be47e3?source=collection_link)

---

## 📁 Frontend Project Structure

```text
Developer-Assessment-Platform/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── dashboard/
│   │   │   ├── users/
│   │   │   ├── companies/
│   │   │   ├── assessments/
│   │   │   └── reports/
│   │   │
│   │   ├── company/
│   │   │   ├── dashboard/
│   │   │   ├── assessments/
│   │   │   ├── manage-questions/
│   │   │   ├── publish/
│   │   │   ├── invite/
│   │   │   ├── results/
│   │   │   └── cheating-activities/
│   │   │
│   │   ├── candidate/
│   │   │   ├── dashboard/
│   │   │   ├── available-assessments/
│   │   │   ├── invitations/
│   │   │   ├── submissions/
│   │   │   ├── results/
│   │   │   └── assessments/
│   │   │
│   │   └── ...
│   │
│   ├── components/
│   └── ...
│
├── lib/
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Redis

### 1. Clone the Frontend Repository

```bash
git clone https://github.com/Sumaiya1044/Developer-Assessment-Platform.git
```

### 2. Navigate to the Project

```bash
cd Developer-Assessment-Platform
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create `.env.local` in the frontend root directory.

For local development:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

For production:

```env
NEXT_PUBLIC_API_URL=https://devassess-backend.onrender.com/api/v1
```

### 5. Run the Development Server

```bash
npm run dev
```

Open:

`http://localhost:3000`

---

## ⚙️ Backend Setup

### 1. Clone the Backend Repository

```bash
git clone https://github.com/Sumaiya1044/DevAssess-Backend.git
```

### 2. Navigate to the Backend

```bash
cd DevAssess-Backend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file and configure the required database, JWT, Redis, Google authentication, and bKash Sandbox credentials.

**Important:** Never commit `.env` files or private credentials to GitHub.

### 5. Start Backend Development Server

```bash
npm run dev
```

### 6. Build Backend

```bash
npm run build
```

### 7. Start Production Server

```bash
npm run start
```

---

## 🌍 Deployment

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | PostgreSQL |
| Cache | Redis |

The frontend and backend are deployed separately and communicate through the configured API base URL.

---

## 🧪 Tested Features

### Admin

- [x] Admin dashboard
- [x] Users management
- [x] Companies management
- [x] Assessments management
- [x] Reports and analytics

### Company

- [x] Company dashboard
- [x] Create assessment
- [x] Manage questions
- [x] Publish assessment
- [x] Invite candidates
- [x] View results
- [x] Cheating activity monitoring

### Candidate

- [x] Candidate dashboard
- [x] Available assessments
- [x] Invitation management
- [x] Assessment attempts
- [x] Submission tracking
- [x] Results and history
- [x] Tab-switch warning

### Payment

- [x] bKash Sandbox payment success flow

---

## 🔒 Security

- JWT-based authentication
- bcrypt password hashing
- Role-based authorization
- Protected backend routes
- Zod request validation
- Helmet security headers
- CORS configuration
- API rate limiting
- Refresh token management
- Payment verification

---

## 🎯 Project Objectives

DevAssess aims to make technical recruitment and developer evaluation easier through a centralized platform.

Key objectives:

- Simplify technical assessment creation
- Improve candidate evaluation
- Manage assessment invitations
- Track candidate performance
- Monitor assessment activity
- Provide structured assessment results
- Support paid technical assessments

---

## 👩‍💻 Developer

**GitHub:** [Sumaiya1044](https://github.com/Sumaiya1044)

**Frontend:** [Developer-Assessment-Platform](https://github.com/Sumaiya1044/Developer-Assessment-Platform)

**Backend:** [DevAssess-Backend](https://github.com/Sumaiya1044/DevAssess-Backend)

---

## 📄 License

This project was developed for educational and academic purposes.