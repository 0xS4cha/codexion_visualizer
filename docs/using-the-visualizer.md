# Using the visualizer

Codexion is a 42 Common Core project: coders sit around a table, share dongles under a FIFO or EDF scheduler, and must compile, debug and refactor before they burn out. The visualizer turns your program's log into a timeline, checks it against the subject's rules and compares it with a reference simulation.

Your command, log and settings stay in your browser (`localStorage`). They reach the server only when you share a run or publish an edge case.

## Loading a run

| Source | How |
| --- | --- |
| Command | Type it, fill in the **Form**, pick a **Preset** or **Randomize** edge-case parameters. |
| Log | Paste it, drop a `.log` or `.txt` file on the log panel, or import it. A command on the first line is detected. |
| Reference simulation | **Run Local Simulation** generates a log from the command with the built-in simulator. |
| Live mode | **Live Connect** streams your program as it runs, see [below](#live-mode). |

The command follows the subject's argument order:

```text
./codexion <coders> <time_to_burnout> <time_to_compile> <time_to_debug> <time_to_refactor> <compiles_required> <dongle_cooldown> <fifo|edf>
```

Each log line is `<timestamp_ms> <coder_id> <action>`, where the action is one of `has taken a dongle`, `is compiling`, `is debugging`, `is refactoring`, `burned out`.

## Views

![Timeline](screenshots/visualizer.png)

| View | What it shows |
| --- | --- |
| **Timeline & Stats** | Canvas timeline that scales to large logs. Zoom with <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + wheel, pan by dragging or <kbd>Shift</kbd> + wheel. Burnout deadlines and issues are marked; the legend toggles actions on and off. A run summary sits below. |
| **Circle Table** | Coders and dongles around the table at the cursor time. |
| **Analysis & Metrics** | The [log validator](log-validator.md) and per-coder metrics: waits, burnout margin, dongle hold time, fairness (Jain index). Click an issue to jump to it on the timeline. |
| **Compare** | Your log next to the reference simulation for the same command, with the first divergence. |

All views share one cursor and the playback controls (play, pause, speed, step by event). <kbd>[</kbd> folds the input column to give the timeline the full width.

| Circle Table | Analysis | Compare |
| --- | --- | --- |
| ![Circle table](screenshots/circle-table.png) | ![Analysis](screenshots/analysis.png) | ![Compare](screenshots/compare.png) |

### Tuning

| Setting | Effect |
| --- | --- |
| Action padding | Visual width of instant actions (such as taking a dongle) on the timeline. |
| Dongle cooldown | Used when the command does not set a dongle cooldown. |
| Live bridge URL | WebSocket address for [live mode](#live-mode). |

## Sharing and export

- **Share Snapshot** stores the run on the server and gives a short link (`/r/:id`). If the API is unreachable, it falls back to a compressed `?share=` link that holds the whole run.
- **Export**: timeline PNG, segments CSV, issues CSV, full analysis JSON and the raw log.

## Edge Case Hub

At `/hub`, after logging in with your 42 account, you can:

- publish an edge case: command, settings, tags and optionally your log;
- vote, comment, search, filter by tag and sort by newest, top, most discussed or oldest;
- **Open** a case to run it with your program, **Replay** the author's log, or check your own log against it;
- browse contributor profiles at `/u/:login`.

## World and Community

- `/world` is a dashboard of where the visualizer is used: world map, cities, referrers, browsers, devices and hub activity, with period filters.
- `/community` lists student repositories whose README links to the visualizer. A [daily workflow](../.github/workflows/users.yml) refreshes `src/assets/users.json`.

## Live mode

[codexion_live](https://github.com/0xS4cha/codexion_live) runs your program and streams its output over a WebSocket:

```bash
./codexion_live -- ./codexion 4 800 200 200 200 5 0 fifo
```

The visualizer connects to `ws://127.0.0.1:8080` by default; the URL can be changed in the settings. When the bridge runs the program itself, the visualizer can ask it to rerun. The message format is in `src/lib/bridgeProtocol.ts`.
