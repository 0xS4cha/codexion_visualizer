# Deployment

The visualizer can run as a static site with no backend. The hub, short share links, profiles and statistics need the API, a Firebase project and a 42 API application.

## Environment variables

Copy `.env.example` to `.env`.

| Variable | Read | Needed for | Description |
| --- | --- | --- | --- |
| `FORTY_TWO_CLIENT_ID` | runtime | 42 login | 42 API application id |
| `FORTY_TWO_CLIENT_SECRET` | runtime | 42 login | 42 API application secret |
| `FORTY_TWO_REDIRECT_URI` | runtime | 42 login | OAuth callback, `https://<your-domain>/api/callback` (locally `http://localhost:3000/api/callback`). Must match the 42 application. |
| `FIREBASE_PROJECT_ID` | runtime | API | Firebase Admin project id (falls back to `VITE_FIREBASE_PROJECT_ID`) |
| `FIREBASE_CLIENT_EMAIL` | runtime | API | Service account email |
| `FIREBASE_PRIVATE_KEY` | runtime | API | Service account private key; `\n` sequences are turned into newlines |
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | build time | Hub, profiles, comments | Firebase web app config, bundled into the client |
| `GITHUB_TOKEN` | runtime | optional | Raises the GitHub API limit for the repository card in `/api/pulse` |
| `ALLOWED_ORIGINS` | runtime | optional | Comma-separated origins that get CORS headers (`*` for all) |
| `DEV_COUNTRY` | runtime | optional | Country code recorded for visits when no Vercel geo header is present (local and Docker) |

`VITE_*` values end up in the JavaScript bundle: they must not hold secrets. Never commit `.env`.

## Vercel

1. Import the repository. The Vite preset is detected.
2. Add the variables above, with `FORTY_TWO_REDIRECT_URI` on your production domain.
3. Deploy. Functions run in the `cdg1` region and every non-API route is rewritten to the SPA (see `vercel.json`).

## Docker

`Dockerfile` builds the app, then runs `docker/server.mjs`, which serves `dist/` and calls the handlers in `api/` with the same rewrites as `vercel.json`. It listens on `PORT` (default 3000) and runs as the `node` user.

```bash
docker compose up --build -d
docker compose logs -f
```

Compose passes the `VITE_FIREBASE_*` values from `.env` as build arguments and loads `.env` at runtime. Without Compose:

```bash
docker build -t codexion-visualizer \
  --build-arg VITE_FIREBASE_API_KEY=... \
  --build-arg VITE_FIREBASE_PROJECT_ID=...   # and the other VITE_FIREBASE_* values
docker run -d -p 3000:3000 --env-file .env codexion-visualizer
```

Changing a `VITE_*` value needs a rebuild; server variables need a restart. To update: `git pull && docker compose up --build -d`.

Put a TLS-terminating reverse proxy in front for production. Rate limiting reads the client IP from `X-Forwarded-For`, so the proxy must set it.

## Firebase

1. Create a project with Cloud Firestore and Authentication enabled.
2. Create a web app and copy its config into the `VITE_FIREBASE_*` variables.
3. Create a service account key (Project settings, Service accounts) and copy `project_id`, `client_email` and `private_key` into the `FIREBASE_*` variables.
4. Security rules (not stored in this repository): the client only reads the `edgecases` collection; every write goes through the API with the Admin SDK. Allow public reads on `edgecases` and deny all client writes.
5. Optional: add a TTL policy on `rateLimits.expiresAt` so old rate limit counters are deleted.

The collections are listed in [Architecture](architecture.md#storage).

## 42 API application

Create an application at [profile.intra.42.fr/oauth/applications](https://profile.intra.42.fr/oauth/applications) with the redirect URI set to `FORTY_TWO_REDIRECT_URI`. Only the `public` scope is requested.

## Community list

`.github/workflows/users.yml` runs `scripts/scrapper.py` every day at 06:00 UTC and commits `src/assets/users.json` when it changes. It uses the workflow's `GITHUB_TOKEN`, or a `USERS_SEARCH_TOKEN` repository secret if set. A fork needs to change the search queries in `scripts/scrapper.py`, which look for links to the original deployment.
