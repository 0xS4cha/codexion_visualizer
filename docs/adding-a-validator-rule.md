# Adding a validator rule

New checks are the most common contribution. A rule lives in one file and shows up in the UI on its own.

1. **Name it.** In `src/core/validateCodexionLog.ts`, add an id to the `IssueRule` union (kebab-case, for example `"double-debug"`).

2. **Label it.** Add the same key to `RULE_LABELS`. TypeScript fails the build until you do. The label is what the **Analysis & Metrics** filter and the issue badge show.

3. **Detect it.** Inside `validateCodexionLog`, find where the state you need is tracked (the per-coder `CoderTrack`, the dongle holders, the burnout entry) and report through `push`:

   ```ts
   push({
     type: "error",            // "warning" if a correct program can still produce it
     rule: "double-debug",
     message: `Coder ${coderId} debugged twice in a row at ${t} ms.`,
     timestamp: t,
     coderId,
     line: entry.line,
   });
   ```

   Always use `push`, never `issues.push`: it applies the per-rule and total caps. Give `timestamp` and `line` whenever you can, so the issue can jump to the timeline. If the rule depends on a command parameter, guard it with `has("<param>")`, as the duration and cooldown checks do, so it stays quiet when the command is missing.

4. **Test it.** In `src/core/__tests__/validateCodexionLog.test.ts`, add a case that triggers the rule and check that a clean log does not:

   ```ts
   it("flags two debugs in a row", () => {
     expect(rules("...log that breaks it...")).toContain("double-debug");
   });
   ```

   The file already has helpers (`rules`, `validate`) and a randomized test that runs the reference simulator and expects no errors. A new rule must keep that one green.

5. **Document it.** Add a row to the table in [log-validator.md](log-validator.md).

6. **Check.** `npm run lint && npm test && npm run build`, then load a log that triggers it with `npm run dev`.
