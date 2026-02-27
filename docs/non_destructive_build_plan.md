# Micro Alarms: Non-Destructive Build Plan

## Executive summary
Micro Alarms should optimize for **data integrity** and **attention safety**.

Core strategy:
1. **Local-first source of truth:** SQLite is authoritative; network is optional.
2. **Transactional state changes:** Confirm/snooze/abort are single-transaction operations with rollback.
3. **Foreground-first micro-timing:** Sub-minute flows run in-app; OS notifications are sparse checkpoints.
4. **Rolling horizon scheduling:** Only schedule near-term alerts; preserve platform limits and reliability.
5. **Recovery-first UX:** Undo windows, catch-up summaries, repair actions, export/import backups.

## Non-destructive principles
- **No silent destructive actions:** never auto-delete runs or steps.
- **Append-only event trail:** every mutation emits an immutable action event.
- **Soft delete everywhere:** use tombstones (`deleted_at`) for templates and records.
- **Idempotent actions:** guard notification taps with idempotency keys.
- **Fail-safe defaults:** app must still work with notification permissions disabled.

## UX safety defaults
- Keep high-frequency reminders in **Run Mode** while app is foregrounded.
- Use OS notifications only for:
  - next required checkpoint,
  - hard deadline warning,
  - catch-up summary after downtime.
- Provide separate actions for:
  - **Snooze this step**,
  - **Shift downstream schedule**.
- Confirm destructive actions with cancel path.

## Scheduler safeguards
- Maintain a rolling horizon and a strict per-platform notification budget.
- Deduplicate outstanding reservations aggressively.
- On restart/reboot/permission change, recompute reservations from DB state.
- If many steps were missed, emit one catch-up summary instead of stale cascades.

## Data model
The baseline schema is in `db/schema.sql` and includes:
- `RoutineTemplate`
- `StepTemplate`
- `RoutineRun`
- `StepInstance`
- `ActionEvent`
- `NotificationReservation`

## Transaction flows (pseudocode)

### Confirm step
1. Begin immediate transaction.
2. Exit early if idempotency key already exists.
3. Insert `ActionEvent(type=CONFIRM)`.
4. Mark `StepInstance` as `DONE`.
5. Recompute schedule + rolling reservations.
6. Commit or rollback on error.

### Snooze step
1. Begin immediate transaction.
2. Exit early if duplicate idempotency key.
3. Insert `ActionEvent(type=SNOOZE)` with snooze metadata.
4. Move `due_at` forward for current step.
5. Shift downstream only if policy allows.
6. Recompute + reserve horizon; commit/rollback.

### Abort run
1. Begin immediate transaction.
2. Append `ActionEvent(type=ABORT_RUN)`.
3. Mark run as `ABORTED`.
4. Mark unresolved steps `ABORTED` (do not delete).
5. Cancel reservations; commit/rollback.

## Minimal safe MVP checklist
- [ ] SQLite DB in WAL mode.
- [ ] `user_version`-based schema migrations.
- [ ] Immutable event log for all state changes.
- [ ] Undo window for confirm/snooze/skip.
- [ ] Foreground Run Mode for micro-timers.
- [ ] Rolling-horizon notifications.
- [ ] Health screen for permission/scheduler status.
- [ ] Backup/export and restore path.
