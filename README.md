# Tamanna Bhalla — Portfolio

A personal portfolio and technical blog built to showcase my projects, technical interests, research, and journey as a Computer Science Engineering student focused on AI/ML and software development.

[GitHub Repository](https://github.com/Tamanna-Bhalla/Portfolio)

---

## Overview

This project is a full-stack personal portfolio featuring a responsive website, project showcase, technical blog, and private content management system.

It combines a React-based frontend with an Express and MongoDB backend, allowing blog articles to be created, edited, published, and managed through a dedicated admin dashboard.

## Features

### Portfolio

- Personal introduction and profile.
- Dedicated About and Projects pages.
- Technical interests and skills showcase.
- Contact page and social links.
- Responsive layouts for desktop, tablet, and mobile.

### Technical Blog

- Dynamic article listing and individual article pages.
- Markdown-based content with syntax highlighting.
- Article categories, tags, and search.
- Reading time and publication metadata.
- Related articles and navigation.
- SEO metadata and social sharing previews.

### Admin Dashboard

- Secure admin authentication.
- Create, edit, publish, and delete articles.
- Save unpublished drafts.
- Markdown editor with live preview.
- Article cover image uploads.
- Category and tag management.
- Session handling and protected API routes.

### Security and Performance

- Password hashing with bcrypt.
- HTTP-only authentication cookies.
- Rate-limited login attempts.
- Input validation and request protection.
- Lazy-loaded routes and reduced-motion support.
- SEO metadata, sitemap, and structured data.

---

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | React, React Router, Vite |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | bcryptjs, signed session cookies |
| Content | Markdown, React Markdown |
| Security | Helmet, CORS, rate limiting |
| Deployment | Docker, Docker Compose |
| Code Quality | ESLint |

---

## Project Structure

```text
Portfolio/
├── public/                  # Static assets
├── server/
│   ├── middleware/          # Authentication middleware
│   ├── models/              # MongoDB models
│   ├── routes/              # API routes
│   ├── uploads/             # Local uploaded images
│   ├── config.js            # Server configuration
│   └── index.js             # Express entry point
├── src/
│   ├── components/          # Shared UI components
│   ├── data/                # Project data
│   ├── lib/                 # API utilities and metadata
│   ├── pages/               # Website pages
│   ├── styles/              # Global styles
│   ├── App.jsx
│   └── main.jsx
├── .dockerignore
├── .env.example
├── Dockerfile
├── compose.yaml
├── package.json
└── vite.config.js
