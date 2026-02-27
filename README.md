# Micro Alarms

A concise **non-destructive first production prototype** for tracking tiny daily actions.

## What is implemented
- Local routine template and run mode.
- Step actions: done, snooze (+2m), skip.
- Abort run without deleting data (marks unresolved steps aborted).
- Immutable action log (append-only events in memory + localStorage).
- Short undo window (15s) for reversible actions.
- Local-first persistence with `localStorage`.

## Run
Open `index.html` in a browser.
