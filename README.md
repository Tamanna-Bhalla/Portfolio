# Tamanna Bhalla — Portfolio & Technical Blog

React + Vite portfolio with a React Router front end, an Express/Mongoose API, Markdown articles, and a private admin area.

## Requirements

- Node.js 22 or newer
- MongoDB, either local or a MongoDB Atlas database

## Local setup

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.
   - URL-encode reserved characters in the MongoDB username and password.
   - Use a strong, unique JWT secret of at least 32 random characters.
   - Use an admin password of at least 14 characters.
   - The first server start creates the configured admin account with a bcrypt password hash. Changing `ADMIN_PASSWORD` later does not overwrite an existing account.
3. Start Vite in one terminal with `npm run dev`.
4. Start the API in another terminal with `npm run dev:server`.
5. Open the Vite URL (normally `http://localhost:5173`) and visit `/admin` to sign in.

Vite proxies `/api` and `/uploads` to the API on port 3001. The API serves the built front end after deployment, so production uses one origin.

## Blog and admin

- Public routes: `/blog` and `/blog/:slug`.
- Admin route: `/admin`; only a valid server session reveals management tools.
- Create drafts, edit and publish Markdown articles, update categories/tags, and upload JPG, PNG, WEBP, or GIF cover images up to 5 MB.
- The editor preview and article pages render GitHub-flavored Markdown with syntax-highlighted code.
- Contact links and project repository/demo URLs remain editable placeholders where details were not supplied.
- The blog starts empty. Publish a real article from the admin area to populate the featured and recent article sections.

The session is an eight-hour, HTTP-only, same-site cookie. Passwords are hashed with bcrypt, login attempts are rate limited, and write requests are origin checked. No credentials are placed in the front-end bundle.

## Phase 4 API reference

The API is mounted at `/api`. JSON endpoints return an `{ error }` object for failures; public article listing returns `{ items, total, page, pages }`. Management endpoints require the `portfolio_session` cookie.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Process liveness and MongoDB connection state. |
| `GET /api/ready` | Public | Readiness check; returns `503` until MongoDB is connected. |
| `POST /api/auth/login` | Public, rate limited | Accepts `{ email, password }`; sets an HTTP-only session cookie. |
| `GET /api/auth/session` | Admin | Returns the signed-in admin email. |
| `POST /api/auth/logout` | Public | Clears the session cookie. |
| `GET /api/posts` | Public | Lists published posts. Supports `page`, `limit` (1–24), `q`, `category`, and `tag`. |
| `GET /api/posts/categories` | Public | Lists supported categories and published-post counts. |
| `GET /api/posts/:slug` | Public | Returns one published article, including Markdown content. Drafts return `404`. |
| `GET /api/posts/admin/all` | Admin | Lists articles, including drafts; optional `status=draft` or `status=published`. |
| `GET /api/posts/admin/taxonomy` | Admin | Returns supported/used categories and all tags. |
| `POST /api/posts/admin` | Admin | Creates a draft or published article. |
| `PUT /api/posts/admin/:id` | Admin | Updates article fields and recalculates reading time/publication state. |
| `DELETE /api/posts/admin/:id` | Admin | Permanently deletes an article. |
| `POST /api/uploads` | Admin | Multipart field `image`; stores a JPG, PNG, WEBP, or GIF up to 5 MB and checks its file signature. |

Posts are validated by Mongoose: titles, excerpts, slugs, categories, status, tags, Markdown length, and image URLs have bounds. Slugs and administrator email addresses have unique indexes. Index initialization completes before the server begins listening. Database outages return `503`; malformed JSON, validation failures, duplicate slugs, oversized bodies, invalid IDs, and unknown API paths have explicit responses.

Supported categories are Artificial Intelligence, Machine Learning, Deep Learning, NLP, DSA, Web Development, and Computer Science. Tags are normalized from comma-separated editor input and limited to 12 per post. Public listing/search never includes drafts or Markdown bodies.

## Commands

- `npm run dev` — Vite development server.
- `npm run dev:server` — Express API with Node watch mode.
- `npm run build` — production front-end build.
- `npm run start` — production Express server; serves the API, uploads, and built front end.
- `npm run lint` — ESLint.

## Deployment

Build with `npm ci && npm run build`, then run `npm start` on a Node 22 host. Configure `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_ORIGIN`, `SITE_URL`, `NODE_ENV=production`, and `TRUST_PROXY=true` as host environment variables. Set `CLIENT_ORIGIN` and `SITE_URL` to the final HTTPS domain. Never commit `.env`.

Uploads are stored on the server filesystem by default. Production hosts with ephemeral filesystems need a persistent disk mounted at `UPLOAD_DIR` or an object storage adapter before relying on image uploads. Keep the MongoDB database persistent and restrict its network access to the application host.

`Dockerfile` provides a production image. Mount a persistent volume for uploads and supply the same environment variables at run time. Actual cloud deployment needs a hosting account, a reachable MongoDB database, and the final public domain.
