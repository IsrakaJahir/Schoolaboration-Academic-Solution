# Schoolaboration (legacy PHP version)

> This is the original PHP/MySQL version, kept for reference. The current app is the Next.js rewrite in the repository root.

A web platform that brings a student's academic life into one place: courses and materials, notes and files, sharing with classmates, a calendar, reminders, to-do lists, team projects and campus news.

![Home page](screenshots/home.jpg)

## Features

| Area | What it does |
|---|---|
| **Accounts** | sign up and log in with hashed passwords; profile picture upload |
| **Dashboard** | recent files, quote of the day, ongoing team projects |
| **Note storage** | create folders, upload files, preview and delete them |
| **Sharing** | share files with another user, plus a "Shared with me" view |
| **Friends** | send, accept and remove friend requests |
| **Courses** | admin adds courses and course materials; students browse them |
| **Productivity** | calendar, reminders, to-do list, exam planner, app lock |
| **Campus news** | news page (with a small Python scraper in `includes/news_scraping.py`) |

<p align="center">
  <img src="screenshots/login.jpg" width="49%" alt="Login page">
  <img src="screenshots/dashboard.jpg" width="49%" alt="Dashboard">
</p>

## Tech stack

PHP 8 (mysqli) · MySQL / MariaDB · HTML5 · CSS3 · JavaScript

## Getting started

1. **Requirements:** PHP 8 with the `mysqli` extension and MySQL or MariaDB (XAMPP, WAMP or MAMP work).
2. **Create the database:**
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. **Configure the connection (optional).** The defaults are `localhost` / `root` / empty password / `schoolaboration`. Override them with environment variables:
   ```bash
   export DB_HOST=localhost DB_USER=root DB_PASS=yourpassword DB_NAME=schoolaboration
   ```
4. **Run:**
   ```bash
   php -S localhost:8000
   ```
   Then open <http://localhost:8000/pages/index.html>, or place the folder in `htdocs/` when using XAMPP.

## Project structure

```
pages/        static pages (landing page, calendar, reminders, to-do list, exams, news, admin pages)
includes/     PHP pages and request handlers (login, signup, dashboard, note storage, files, sharing, friends, courses)
  db_connection.php   shared database connection, configured through DB_* environment variables
css/  js/     stylesheets and the calendar script
images/       logos, illustrations and default profile pictures
database/     schema.sql: tables for users, folders, files, sharing, friends, courses and quotes
archive/      earlier drafts kept for reference
```

## Security

- Passwords are stored with `password_hash()` and checked with `password_verify()`. The session ID is regenerated at login.
- All queries that use user input go through prepared statements or escaping.
- Folder names and uploaded file names are sanitised, which prevents path traversal and overwriting of other files.
- Database credentials are not hard-coded and are read from environment variables.

## Team

Developed by [Israka Jahir](https://github.com/IsrakaJahir) and [Sadia Sultana](https://github.com/Sadia-Sultana-Tithi).
