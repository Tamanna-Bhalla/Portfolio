# Tamanna Bhalla — Portfolio & Technical Blog

React + Vite portfolio with a React Router front end, an Express/Mongoose API, Markdown articles, and a private admin area.

## Requirements

- Node.js 22 or newer
- MongoDB, either local or a MongoDB Atlas database

## Local setup

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env` and set `NODE_ENV=development`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. For local browsing also set `CLIENT_ORIGIN=http://localhost:5173`, `SITE_URL=http://localhost:5173`, and `UPLOAD_DIR=server/uploads`.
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

The app also provides keyboard skip navigation, visible focus states, reduced-motion support, route-level code splitting, page metadata, social preview tags, a sitemap, and article structured data. Production HTML includes route-specific metadata before the client app loads.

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

The production container runs on Node 22 and uses a separate build stage, a non-root runtime user, and production-only dependencies. The Express app serves the built frontend and API on one origin, which keeps the HTTP-only `SameSite=Strict; Secure` admin cookie working without cross-site cookie exceptions.

1. Copy `.env.example` to `.env.production`. Set a reachable `MONGODB_URI`, a unique random `JWT_SECRET` (at least 32 characters), and the initial `ADMIN_EMAIL` and `ADMIN_PASSWORD` (at least 14 characters). Replace every sample value.
2. Set `CLIENT_ORIGIN` and `SITE_URL` to the same exact public HTTPS origin, without a path. Production startup rejects non-HTTPS or mismatched origins and weak/sample secrets.
3. Restrict the MongoDB network access list to the application host and use a dedicated database/user. Percent-encode reserved characters in URI credentials.
4. On a Linux host with Docker Compose and a TLS reverse proxy, run `docker compose build` and then `docker compose up -d`. Compose reads `.env.production`, binds Node to `127.0.0.1:3001`, trusts one reverse proxy, and stores uploaded images in the persistent `portfolio_uploads` Docker volume.
5. Configure the reverse proxy to terminate TLS and forward requests to `http://127.0.0.1:3001`, including the standard `Host` and `X-Forwarded-Proto` headers. The app exposes `/api/health` for liveness and `/api/ready` for readiness (MongoDB connected).
6. Back up both MongoDB and the uploads volume. `docker compose down` preserves the volume; `docker compose down --volumes` removes it.

For a non-Docker host, build with `npm ci && npm run build`, then start with `npm start`. Set `NODE_ENV=production`, `PORT`, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLIENT_ORIGIN`, `SITE_URL`, `TRUST_PROXY=true` (when behind one proxy), and `UPLOAD_DIR` in the host environment. Mount persistent storage at `UPLOAD_DIR`; images will be lost if the host filesystem is ephemeral. An object-storage adapter (such as S3-compatible storage) is not part of this app yet.

Never commit `.env` or `.env.production`. The repository ignores both. The current `.env` remains for local use; create and fill `.env.production` separately for deployment.

### Deployment inputs still needed

- The final public domain and TLS reverse-proxy/hosting provider.
- A production MongoDB database and its network allowlist.
- A generated production JWT secret and the intended initial admin credentials.
- Whether the deployment host supports a persistent Docker volume/disk or requires an object-storage adapter.
