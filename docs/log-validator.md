# Log validator

The validator (`src/core/validateCodexionLog.ts`) replays your log against the command's parameters and reports each rule it breaks. Errors break the subject; warnings point at something suspicious. Click an issue in **Analysis & Metrics** to jump to it on the timeline.

![Analysis](screenshots/analysis.png)

## Rules

| Rule id | Label | Level | Checks |
| --- | --- | --- | --- |
| `invalid-line` | Invalid line | warning | Each line matches `<timestamp> <coder> <action>`. |
| `unknown-action` | Unknown action | warning | The action is one of the five the subject allows. |
| `timestamp-order` | Timestamp order | error | Timestamps never go back. |
| `after-burnout` | Log after burnout | error | Nothing is printed after a burnout. |
| `coder-range` | Coder id | error | Coder ids are between 1 and the number of coders. |
| `idle-coder` | Idle coder | warning | Every coder logs at least one action. |
| `dongle-conflict` | Dongle conflict | error | A coder holds at most 2 dongles, compiles with exactly 2, and the dongles held can be placed around the table. |
| `transition` | Invalid transition | error | States follow take, take, compile, debug, refactor. |
| `duration` | Duration | error, warning | Compile, debug and refactor last the times from the command. |
| `cooldown` | Cooldown | error | A dongle is not taken again before its cooldown ends. |
| `burnout-precision` | Burnout delay | error | A burnout is logged less than 10 ms after the deadline. |
| `burnout-early` | Early burnout | error | No coder burns out before its deadline. |
| `missed-burnout` | Missed burnout | error | A coder past its deadline does not keep working. |
| `incomplete` | Incomplete run | warning | Without a burnout, every coder reached the required number of compiles. |
| `scheduler` | Scheduler | warning | Possible FIFO or EDF violations: a coder got a dongle someone else had priority for. |
| `missing-params` | Missing command | warning | The command is complete; checks that need it are skipped otherwise. |
| `truncated` | Truncated | warning | Shown when the report hides issues to stay readable. |

## Limits

- The 10 ms burnout tolerance is `TOLERANCE_MS`.
- The report keeps at most 100 issues per rule and 500 in total; the rest are counted under `truncated`.
- Thread scheduling is not deterministic, so a scheduler warning or a divergence in **Compare** is not always a bug. A different outcome (who burns out, when) usually is.

To add a rule, see [Adding a validator rule](adding-a-validator-rule.md).
