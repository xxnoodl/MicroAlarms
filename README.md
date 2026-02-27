# Micro Alarms

Micro Alarms is a mobile/desktop app concept that helps you track tiny actions that add up through your day (wake sequence, hygiene chain, hydration, focus sessions, breaks, and routine transitions).

## Why this repo is now lightweight
You raised a valid concern: we should not lock in implementation details too early.

This repository now focuses on **product definition first**:
- user problem,
- UX behavior,
- MVP boundaries,
- phased build plan.

Database schema and persistence-level decisions are intentionally deferred until after the first clickable prototype and core flow validation.

## Current scope
- `docs/product_brief.md` — product-first brief with concrete examples and MVP scope.
- `docs/build_phases.md` — phased implementation plan from prototype to reliable reminders.

## Out of scope (for now)
- Final database schema
- Cross-platform storage contracts
- Sync architecture
- Notification engine internals

These will be introduced once the first app shell + routine flow is implemented and validated.
