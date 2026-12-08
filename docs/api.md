# API reference

All routes live under `/api`, one file per route in `api/`. They run as Vercel functions, or through `docker/server.mjs` in the Docker image.

Write routes validate their payloads and are rate limited per IP or per user. Routes marked **auth** expect `Authorization: Bearer <Firebase ID token>`.

| Route | Methods | Auth | Rate limit | Purpose |
| --- | --- | --- | --- | --- |
| `/login` | `GET` | | | Redirects to 42 OAuth |
| `/callback` | `GET` | | | Exchanges the 42 code, issues a Firebase custom token and redirects to `/hub` |
| `/protected-route` | `GET` `POST` | auth | | Checks the current session |
| `/runs` | `GET` `POST` | | 120/min read, 20/h write, per IP | Short share links: `POST` a run, `GET ?id=` to read it |
| `/cases/save` | `POST` | auth | 5/h per user | Publish an edge case |
| `/cases/vote` | `POST` | auth | 60/min per user | Up or down vote |
| `/cases/comments` | `GET` `POST` `DELETE` | auth for writes | 120/min read per IP, 10/min write per user | Comments of an edge case; you can delete only your own |
| `/visit` | `POST` | | 30/min per IP | Anonymous visit analytics |
| `/stats` | `GET` | | | Aggregated statistics for `/world`; `?range=7d`, `30d` (default), `90d` or `all` |
| `/pulse` | `GET` | | | Home page data: live visitors, countries, GitHub repository, top edge cases |

## Payload limits

From `LIMITS` in `api/_utils/validation.ts`:

| Field | Limit |
| --- | --- |
| Title | 120 characters |
| Description | 2000 characters |
| Tags | 5 |
| Command | 300 characters |
| Comment | 1000 characters |
| Log | 100,000 lines, 800,000 bytes |

## Errors and CORS

Errors are JSON: `{ "error": "<message>" }` with the matching status (400, 401, 403, 405, 413, 429, 500). Other methods get `405`.

CORS headers are sent only to origins listed in `ALLOWED_ORIGINS` (or to every origin with `*`). Same-origin calls from the app need nothing.
