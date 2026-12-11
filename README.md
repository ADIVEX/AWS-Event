# Rungta University Event Hub

> **Official Full-Stack Campus Event Portal, AI Assistant & Authenticated Admin Dashboard**  
> Built for **Rungta University, Bhilai (Chhattisgarh)** & **AWS Student Builders Group**.

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.5.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![SQLite](https://img.shields.io/badge/Database-node%3Asqlite-003B57?logo=sqlite&logoColor=white)](https://nodejs.org/api/sqlite.html)
[![Gemini AI](https://img.shields.io/badge/AI%20Assistant-Gemini%20Flash-4285F4?logo=google-gemini&logoColor=white)](https://ai.google.dev/)
[![Vercel Ready](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Overview

**Rungta University Event Hub** is a zero-dependency-bloat, production-structured web platform for managing campus-wide technical fests, hackathons, workshops, and cultural flagship events. It pairs a high-contrast dark public portal with a relational **SQLite (`node:sqlite`)** backend, **role-based Admin Dashboard**, **automated confirmation emails**, a **Gemini-powered side AI Assistant**, and **Vercel serverless deployment** support.

---

## Key Features

### Public Campus Portal
- **Live Event Catalog (`/api/public/catalog`):** Dynamically renders upcoming events, seat availability, tracks, schedules, speakers, venues, and campus notice banners across `index.html`, `events.html`, `tracks.html`, `agenda.html`, `speakers.html`, `venue.html`, and `about.html`.
- **3-Step Event Registration (`register.html`):**
  - Server-side validation, duplicate `(event_id, email)` protection, and automatic waitlist assignment when capacity is reached.
  - Generates a unique Registration ID (`RU-2026-XXXXXX`), exact UTC/IST timestamps, downloadable `.ics` calendar invite, and digital entry pass.
- **Email Confirmation & Organizer Notification:**
  - Builds a custom HTML confirmation pass and delivers via SMTP (`lib/mailer.js`) and/or EmailJS (`register.html`).
  - Automatically sends a confirmation copy to the configured organizer inbox (`NOTIFICATION_EMAIL`, defaulting to `ap2027286@gmail.com`).
- **Digital Pass Verification (`/api/registrations/verify`):** Instant lookup by Registration ID or email address.
- **Gemini AI Side Assistant (`assets/assistant.js` & `POST /api/assistant`):**
  - Slide-over side drawer available on all public pages.
  - Grounded in live SQLite catalog data (events, venues, speakers, tracks, and schedules) with clickable navigation links to jump directly to any page.

### Security & Admin Dashboard
- **Authenticated Admin Portal (`/admin-login` → `/admin`):**
  - `scrypt` salted password hashing with `crypto.timingSafeEqual` verification.
  - `HttpOnly` database-backed sessions (`admin_sessions`) with HMAC-SHA256 token hashing.
  - Role-based access control (`super_admin` and `coordinator`).
- **SaaS Admin Console (`private/admin-dashboard.html`):**
  - **Overview:** 6 live KPI cards, seat utilization meters, and audit trail.
  - **Registrations Management:** Search, date range, status/event filters, sort, pagination, detail drawer, status updates, deletion, CSV export, and PDF table export (`lib/pdf.js`).
  - **Analytics:** Database-driven SVG charts for registration trends, 14-day activity, and department/status breakdowns.
  - **Resource CRUD:** Manage campus events, speakers, venues, and the site-wide notice banner.

---

## Architecture & Project Structure

```text
.
├── api/
│   └── index.js                # Vercel serverless entrypoint wrapping server.js
├── assets/
│   ├── assistant.js            # Side-drawer Gemini AI Assistant UI & navigation widget
│   ├── portal-api.js           # Shared frontend API client & assistant loader
│   ├── app.js                  # Public portal UI interactions
│   ├── style.css               # Shared dark-theme stylesheet
│   └── gallery/                # Campus & event media assets
├── lib/
│   ├── db.js                   # Relational SQLite schema, seeding & queries (node:sqlite)
│   ├── email-template.js       # Responsive HTML/text registration pass generator
│   ├── env.js                  # Lightweight .env loader
│   ├── mailer.js               # Zero-dependency TLS/STARTTLS SMTP client
│   └── pdf.js                  # Zero-dependency PDF export builder
├── private/
│   └── admin-dashboard.html    # Protected Admin Dashboard (served only to authenticated admins)
├── tests/
│   └── verify.js               # Static, syntax, security, and full-stack integration suite
├── server.js                   # Core HTTP server, API routes, auth & static allowlist
├── vercel.json                 # Vercel routing & serverless function bundling config
├── .env.example                # Environment variable template
└── package.json
```

---

## Local Setup

### Prerequisites
- **Node.js `>= 22.5.0`** (tested on `v24.19.0` for built-in `node:sqlite`)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and update the credentials and keys:

```bash
cp .env.example .env
```

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Local HTTP port | `3000` |
| `DB_PATH` | SQLite database path | `./data/rungta_events.db` |
| `SESSION_SECRET` | Secret for signing session tokens | `replace-with-long-random-secret` |
| `ADMIN_EMAIL` | Super Admin login email | `admin@rungta.ac.in` |
| `ADMIN_PASSWORD` | Super Admin password | *(set a strong password)* |
| `COORDINATOR_EMAIL` | Coordinator login email | `coordinator@rungta.ac.in` |
| `COORDINATOR_PASSWORD` | Coordinator password | *(set a strong password)* |
| `SMTP_HOST` / `SMTP_PORT` | Outgoing SMTP server & port | `smtp.gmail.com` / `465` |
| `SMTP_USER` / `SMTP_PASS` | Gmail address & App Password | `ap2027286@gmail.com` |
| `NOTIFICATION_EMAIL` | Organizer inbox for registration copies | `ap2027286@gmail.com` |
| `GEMINI_API_KEY` | Google Gemini API key for the AI Assistant | *(your Gemini API key)* |

### 2. Start the Server
```bash
npm start
```
- **Public Portal:** `http://localhost:3000`
- **Admin Login:** `http://localhost:3000/admin-login`
- **Health Check:** `http://localhost:3000/api/health`

### 3. Run Verification Tests
```bash
npm test
```

---

## Deploying to Vercel

This project is pre-configured for **Vercel** via `api/index.js` and `vercel.json`:

1. Push the repository to GitHub/GitLab/Bitbucket (ensure `.env` and `data/` are gitignored).
2. Import the project in **Vercel** and set the **Node.js Version** to **22.x** (or **24.x**) in Project Settings.
3. Add the environment variables from `.env.example` in **Vercel → Settings → Environment Variables**:
   - `SESSION_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `COORDINATOR_EMAIL`, `COORDINATOR_PASSWORD`
   - `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `NOTIFICATION_EMAIL`
   - `GEMINI_API_KEY`
4. Deploy with Vercel CLI or Git push:
   ```bash
   npx vercel --prod
   ```

> [!NOTE]
> On Vercel Serverless Functions, the local filesystem is read-only outside `/tmp`, so `lib/db.js` automatically uses `/tmp/rungta_events.db` when `VERCEL` is set. Note that `/tmp` storage is ephemeral across cold starts; for long-term production persistence on serverless, pair with a managed database or persistent volume.

---

## License

MIT © Rungta University Event Hub
