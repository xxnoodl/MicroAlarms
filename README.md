# Micro Alarms

Micro Alarms is a local-first mobile/desktop app concept for tracking minute-by-minute routines without creating notification overload.

## Problem it solves
People can remember major tasks but still lose time and energy on tiny routine steps (wash face, log day plan, short shower/brush sequence, hydration cadence, study blocks, breaks).

## Product direction
This repository currently contains the non-destructive architecture plan and a safe-MVP schema:

- Local-first, transactional state machine in SQLite.
- Immutable audit log for every state transition.
- Rolling-horizon scheduling with conservative notification budgets.
- Foreground-first "Run Mode" for micro timers.
- Recovery-first UX (undo windows, catch-up summaries, backup/restore).

See `docs/non_destructive_build_plan.md` and `db/schema.sql`.
