# Architecture

A Vite + React single-page app, plus a few serverless functions for the features that need shared state. Everything that reads a log runs in the browser.

```text
Browser
  React pages ── Redux store (saved in localStorage)
     │
     ▼
  simulationClient ──► Web Worker ──► src/core: parse, validate, metrics, compare, simulate
     ▲
  useLiveConnection ◄── ws://127.0.0.1:8080 (codexion_live, optional)

     │ fetch /api/*                         ▲ read `edgecases` directly
     ▼                                      │
Server: Vercel functions, or docker/server.mjs in the Docker image
  /api/login, /api/callback    42 OAuth, Firebase custom token
  /api/runs                    short share links
  /api/cases/*                 Edge Case Hub
  /api/visit, /stats, /pulse   usage statistics
     │ Firebase Admin
     ▼
Cloud Firestore (every write goes through the API)
```

## Directories

| Path | Content |
| --- | --- |
| `src/core/` | Framework-free logic: log parser, validator, metrics, comparison, reference simulation, and the Web Worker that runs them. Unit tested in `src/core/__tests__/`. |
| `src/components/Codexion/` | Feature components: timeline (canvas renderer in `timeline/`), circle table, analysis, compare, hub cards, world panels. |
| `src/components/ui/` | shadcn/ui primitives and the vendored map component (`map.tsx`). |
| `src/pages/` | Route-level pages, lazy loaded by `src/lib/router.ts`. |
| `src/store/` | Redux slices (`input`, `settings`, `view`) and `localStorage` persistence. |
| `src/hooks/` | Simulation, playback, live connection and API data hooks. |
| `src/lib/` | Share links, exporters, analytics, live bridge protocol, world stats helpers. Tested in `src/lib/__tests__/`. |
| `src/config/` | Firebase client, hub tags, terms and privacy text. |
| `src/assets/users.json` | Community list, written by the daily workflow. |
| `api/` | Serverless functions, one file per route. Shared helpers in `api/_utils/` (CORS, auth, rate limiting, validation, stats). |
| `docker/server.mjs` | Node server for the Docker image: serves `dist/` and calls the `api/` handlers, mirroring `vercel.json`. |
| `scripts/scrapper.py` | Finds GitHub READMEs that link to the visualizer, for `/community`. |
| `scripts/og/` | Source and renderer of `public/og-image.png`. |

## Principles

- **Pure core.** `src/core` imports no React and no browser API beyond the worker entry. The UI renders what the core computes.
- **Off the main thread.** `simulationClient.ts` sends the log to `simulation.worker.ts`; if workers are unavailable it runs the same code on the main thread.
- **Local first.** Loading, validating and simulating need no backend. The API only powers sharing, the hub and statistics.

## Data flow for one run

1. The command and log come from the input panel, a share link, a hub case or live mode, and land in the `input` slice.
2. `CodexionSimulationContext` passes them to `prepareSimulation` in the worker: parse (`parseCodexionLog.ts`), resolve parameters (`commandParams.ts`), validate (`validateCodexionLog.ts`), compute metrics (`metrics.ts`) and timeline segments.
3. The views read the result. Playback (`usePlayback`) moves one shared cursor.
4. **Compare** runs the reference simulator (`codexionLocalSimulation.ts`) on the same command and diffs the two logs (`compareLogs.ts`).

## Routes

| Path | Page |
| --- | --- |
| `/` | Visualizer |
| `/hub` | Edge Case Hub (writing requires 42 login) |
| `/world` | Usage dashboard |
| `/community` | Student repositories that link to the visualizer |
| `/r/:id` | Shared run |
| `/u/:login` | Contributor profile |
| `/login`, `/terms`, `/privacy` | Authentication and legal pages |

## Storage

| Firestore path | Written by | Content |
| --- | --- | --- |
| `edgecases/{id}` | `/api/cases/save`, `/api/cases/vote` | Published edge cases and their votes |
| `edgecases/{id}/comments/{id}` | `/api/cases/comments` | Comments |
| `runs/{id}` | `/api/runs` | Shared runs behind `/r/:id` |
| `visits/{id}` | `/api/visit` | One document per visit, for live counts and the world map |
| `stats/global`, `stats/global/days/{date}` | `/api/visit`, `/api/runs` | Aggregated counters |
| `rateLimits/{key}` | `api/_utils/security.ts` | Fixed-window rate limit counters |

Authentication: `/api/callback` exchanges the 42 OAuth code, then issues a Firebase custom token. Write routes verify the Firebase ID token (`requireUser` in `api/_utils/security.ts`).

See the [API reference](api.md) for each route.
