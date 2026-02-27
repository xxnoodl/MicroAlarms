# Micro Alarms — Build Phases

## Phase 0: Product framing (current)
- Finalize MVP scope and key user journeys.
- Define first routine templates and interaction copy.

## Phase 1: Clickable app shell
- Screens: Home, Routine Template, Active Run, Summary.
- Manual step progression with mock data.
- No persistence lock-in yet.

## Phase 2: Functional local MVP
- Add local persistence layer.
- Implement start/stop run and step state updates.
- Add lightweight local notification scheduling for checkpoints.

## Phase 3: Reliability hardening
- Add rollback-safe state updates.
- Add missed-step catch-up flow.
- Add backup/export and restore.

## Phase 4: Expansion
- More routine presets.
- Better analytics and habit insights.
- Evaluate sync only after local behavior is stable.
