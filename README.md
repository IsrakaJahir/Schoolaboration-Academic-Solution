# Schoolaboration

[![CI](https://github.com/IsrakaJahir/Schoolaboration-Academic-Solution/actions/workflows/ci.yml/badge.svg)](https://github.com/IsrakaJahir/Schoolaboration-Academic-Solution/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js_15-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?logo=drizzle&logoColor=black)
![SQLite / libSQL](https://img.shields.io/badge/SQLite_%2F_libSQL-003B57?logo=sqlite&logoColor=white)

An academic collaboration platform for university students. Students can:
- organise study material in folders;
- add classmates as friends and share files with them;
- build shared course libraries;
- keep notes and track assignments with due dates.

![Dashboard](docs/screenshots/dashboard.jpg)

> 📄 Project report: [Schoolaboration_Technical_Report.pdf](Schoolaboration_Technical_Report.pdf)

> **Version 2** is a full rewrite of the original PHP/MySQL project on a modern, typed, tested stack. The original code is kept in [`legacy-php/`](legacy-php/).

## Features

| | |
|---|---|
| **Accounts** | Sign up and log in with email and password. Passwords are hashed with bcrypt, and sessions are signed, HTTP-only JWT cookies. |
| **Folders and files** | Create folders and upload PDFs, Office documents, images, text, CSV or ZIP files (up to 10 MB). Files can be previewed, downloaded or deleted. |
| **Friends** | Send friend requests by email, then accept or decline them. If two students request each other, they become friends automatically. |
| **Sharing** | Share any file with a friend and stop sharing at any time. Shared files appear under *Shared with me*. |
| **Course libraries** | Create a course (e.g. CSE225). Any student can add lecture slides or past papers, and only the uploader or the course owner can remove them. |
| **Notes** | Quick study notes that you can edit in place. |
| **Tasks** | Assignments and exams with due dates, ordered by urgency. Overdue and soon-due items are highlighted on the dashboard. |
| **Dashboard** | Counts, upcoming deadlines, recently shared files and a quote of the day. |
| **Responsive** | Works on phones and desktops, with accessible labels and keyboard focus styles. |

<p align="center">
  <img src="docs/screenshots/folder.jpg" width="49%" alt="Folder with files shared with friends">
  <img src="docs/screenshots/courses.jpg" width="49%" alt="Course libraries">
</p>
<p align="center">
  <img src="docs/screenshots/tasks.jpg" width="49%" alt="Tasks with due dates">
  <img src="docs/screenshots/friends.jpg" width="49%" alt="Friends and requests">
</p>
<p align="center">
  <img src="docs/screenshots/landing.jpg" width="74%" alt="Landing page">
  <img src="docs/screenshots/mobile.jpg" width="24%" alt="Mobile view">
</p>

## Tech stack

| Layer | Choice |
|---|---|
| Framework | **Next.js 15** (App Router, React Server Components, Server Actions) with **React 19** |
| Language | **TypeScript** (strict) |
| Styling | **Tailwind CSS 4**, lucide icons |
| Database | **SQLite** through **libSQL**, with the **Drizzle ORM** schema and migrations. The same code runs against [Turso](https://turso.tech) in production by changing `DATABASE_URL`. |
| Validation | **Zod** schemas on every form |
| Auth | **bcryptjs** password hashing and **jose** signed session cookies. Middleware protects routes. |
| Testing | **Vitest** (45 unit and integration tests on an in-memory database) and **Playwright** (end-to-end browser tests) |
| Tooling | ESLint, GitHub Actions CI, Docker multi-stage build |

## Getting started

Requires Node.js 22.6 or later.

```bash
git clone https://github.com/IsrakaJahir/Schoolaboration-Academic-Solution.git
cd Schoolaboration-Academic-Solution
npm install
cp .env.example .env        # then set SESSION_SECRET
npm run db:setup            # creates data/schoolaboration.db, applies migrations, adds demo data
npm run dev                 # http://localhost:3000
```

Demo login: `demo@schoolaboration.dev` / `demo-password`

### With Docker

```bash
SESSION_SECRET=$(openssl rand -base64 32) docker compose up --build
```

The container applies database migrations on start. Data and uploads are kept in the `schoolaboration-data` volume.

### Scripts

| Command | |
|---|---|
| `npm run dev` / `build` / `start` | develop, build, serve |
| `npm test` | unit and integration tests (Vitest) |
| `npm run test:e2e` | browser tests (Playwright; run `npx playwright install chromium` once) |
| `npm run lint` / `typecheck` | ESLint and `tsc` |
| `npm run db:generate` | create a migration after changing `src/db/schema.ts` |
| `npm run db:migrate` / `db:seed` | apply migrations / add quotes and the demo account |

## Project structure

```
src/
  app/
    (auth)/            login and sign-up pages
    (app)/             signed-in pages: dashboard, folders, shared, courses, friends, notes, tasks
    actions/           server actions: validate input, check the session, call the server layer
    api/files, api/materials   permission-checked downloads
  server/              business rules (friendships, sharing, permissions), testable without Next.js
  db/                  Drizzle schema, client, migrate and seed scripts
  lib/                 auth (sessions, hashing), validation schemas, upload rules, storage
  components/          shared UI (forms, sidebar, cards)
  middleware.ts        redirects signed-out users away from private pages
drizzle/               SQL migrations
tests/unit/            Vitest tests
tests/e2e/             Playwright tests
legacy-php/            original PHP/MySQL version
```

## Security

- Passwords are hashed with bcrypt (12 rounds). Logins with an unknown email take as long as those with a wrong password.
- Sessions are HS256-signed JWTs in `HttpOnly`, `SameSite=Lax` cookies, `Secure` in production. Server Actions also check the request origin, which protects against CSRF.
- Every query goes through Drizzle with bound parameters, so there is no SQL string building.
- Each action checks ownership on the server. For example, a file can only be shared with an accepted friend. These rules are covered by tests.
- Downloads go through a route that checks the requester is the owner or a share recipient. It returns 404 for both "missing" and "not yours", so file IDs cannot be probed.
- Uploads are checked against an allow-list of extensions and a size limit. They are stored under random UUID names outside the web root and served with `Content-Disposition` and a sandboxing CSP.
- Login redirects only go to local paths (no open redirect). Security headers (`X-Frame-Options`, `nosniff`, `Referrer-Policy`) are set on every response.

## What changed from version 1

| Version 1 (PHP) | Version 2 |
|---|---|
| Separate PHP pages that mix SQL and HTML | Typed components, with a separate server layer for business rules |
| MySQL with a schema reconstructed by hand | Drizzle schema with versioned migrations, foreign keys and cascades |
| Users identified by phone number in URLs and forms | Users identified by a signed session; IDs are never trusted from the client |
| Hand-written CSS and jQuery | Tailwind CSS, responsive and accessible |
| No tests | 45 unit and integration tests, end-to-end browser tests, and CI on every push |
| Manual XAMPP set-up | `npm run db:setup && npm run dev`, or Docker |

## Team

Developed by [Israka Jahir](https://github.com/IsrakaJahir) and [Sadia Sultana](https://github.com/Sadia-Sultana-Tithi).
