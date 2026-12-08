# Getting started

## Prerequisites

- Node.js 22 or later, and npm
- The [Vercel CLI](https://vercel.com/docs/cli), only to run the API routes locally
- A Firebase project and a [42 API application](https://profile.intra.42.fr/oauth/applications), only for the features that need an account (Edge Case Hub, profiles, comments)

The visualizer, the validator, the reference simulation and live mode run entirely in the browser and need none of the above except Node.

## Install

```bash
git clone https://github.com/0xS4cha/codexion_visualizer.git
cd codexion_visualizer
npm install
cp .env.example .env    # optional, see Deployment for each variable
```

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Front end only (Vite). Visualizer, reference simulation and live mode work without a backend. |
| `npm run vercel` | Front end and serverless API on `http://localhost:3000` (hub, sharing, stats, 42 login). |
| `npm run build` | Strict type check and production build into `dist/`. |
| `npm run preview` | Serve the production build. |
| `npm test` | Unit tests (Vitest). |
| `npm run test:watch` | Unit tests in watch mode. |
| `npm run lint` | ESLint. |
| `npx knip` | Unused files, exports and dependencies (config in `knip.json`). |

## Run with Docker

No Node or Vercel CLI needed. The image serves the production build and the API routes on port 3000.

```bash
docker compose up --build
# http://localhost:3000
```

Or without Compose:

```bash
docker build -t codexion-visualizer .
docker run --rm -p 3000:3000 --env-file .env codexion-visualizer
```

Without a `.env`, the browser-only features work and the API-backed ones return errors. `VITE_FIREBASE_*` variables are inlined at build time: Compose reads them from `.env`; with plain `docker build`, pass each one as `--build-arg`. Details in [Deployment](deployment.md#docker).

## Testing with your own Codexion

1. Build your project and run it, saving the output: `./codexion 4 800 200 200 200 5 0 fifo > run.log`.
2. Open the visualizer, paste the command, then drop `run.log` on the log panel.
3. Or stream it live with [codexion_live](https://github.com/0xS4cha/codexion_live), see [Live mode](using-the-visualizer.md#live-mode).

## Next

- [Using the visualizer](using-the-visualizer.md)
- [Architecture](architecture.md) before your first change
- [CONTRIBUTING.md](../CONTRIBUTING.md)
