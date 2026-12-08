<div align="center">

<img src="public/42_Logo.svg" alt="42" width="64" />

# Codexion Visualizer

**Debug, validate and share your 42 Codexion scheduler, one timeline at a time.**

[![CI](https://github.com/0xS4cha/codexion_visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/0xS4cha/codexion_visualizer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-white.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-emerald.svg)](https://codexion-visualizer.sacha-dev.me/)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178c6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=black)

[**Live demo**](https://codexion-visualizer.sacha-dev.me/) · [Edge Case Hub](https://codexion-visualizer.sacha-dev.me/hub) · [Documentation](docs/README.md) · [Report a bug](https://github.com/0xS4cha/codexion_visualizer/issues/new/choose)

<img src="docs/screenshots/visualizer.png" alt="Timeline of a five-coder run" width="860" />

</div>

Codexion is a 42 Common Core project in which coders share dongles under a FIFO or EDF scheduler and must compile, debug and refactor without burning out. Paste your command and your program's log: the visualizer draws the run, checks it against the subject's rules and points to the exact line that breaks them.

Everything runs in the browser. Your command and log stay local until you choose to share them.

<p align="center">
  <img src="docs/screenshots/circle-table.png" alt="Circle table" width="280" />
  <img src="docs/screenshots/analysis.png" alt="Log validation and metrics" width="280" />
  <img src="docs/screenshots/compare.png" alt="Comparison with the reference simulation" width="280" />
</p>

| View | What it gives you |
| --- | --- |
| [Timeline](docs/using-the-visualizer.md#views) | Canvas timeline with zoom, pan, burnout deadlines, issue markers and playback |
| [Circle Table](docs/using-the-visualizer.md#views) | Coders and dongles around the table at the cursor time |
| [Analysis & Metrics](docs/log-validator.md) | 17 validation rules and per-coder waits, margins, dongle use and fairness |
| [Compare](docs/using-the-visualizer.md#views) | Your log against a reference simulation, with the first divergence |
| [Edge Case Hub](docs/using-the-visualizer.md#edge-case-hub) | Community edge cases to replay, vote on and discuss (42 login) |

## Features

- **Four ways in**: paste a command or log, drop a file, run the built-in reference simulation, or stream your program live with [codexion_live](https://github.com/0xS4cha/codexion_live).
- **A validator that cites lines**: timestamp order, dongle conflicts, durations, cooldowns, burnout precision, scheduler order and more.
- **Large logs stay smooth**: parsing and analysis run in a Web Worker, the timeline draws on a canvas.
- **Share and export**: short `/r/:id` links, timeline PNG, CSV and JSON exports.
- **Local first**: no backend needed to visualize, validate or simulate.

## Quick start

```bash
git clone https://github.com/0xS4cha/codexion_visualizer.git
cd codexion_visualizer
npm install && npm run dev
```

Or with Docker: `docker compose up --build`, then open <http://localhost:3000>. The hub, sharing and statistics need the API and a Firebase project: see [Getting started](docs/getting-started.md) and [Deployment](docs/deployment.md).

## Documentation

- [Getting started](docs/getting-started.md) · [Using the visualizer](docs/using-the-visualizer.md) · [Log validator](docs/log-validator.md)
- [Architecture](docs/architecture.md) · [API reference](docs/api.md) · [Deployment](docs/deployment.md) · [Adding a validator rule](docs/adding-a-validator-rule.md)

## Built with

React 19, TypeScript, Vite, Redux Toolkit, Tailwind CSS 4, shadcn/ui, Recharts and MapLibre GL in the browser; Vercel serverless functions, Firebase (Auth, Firestore) and 42 OAuth on the server; Vitest, ESLint and Knip for quality.

## Contributing

Bug reports, new validator rules and UI improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [code of conduct](CODE_OF_CONDUCT.md). Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

If the visualizer saved you time, a ⭐ on the repository helps.

## License

[MIT](LICENSE)

<div align="center">
<sub>Built by 42 students, for 42 students.</sub>
</div>
