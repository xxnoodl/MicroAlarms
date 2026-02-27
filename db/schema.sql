PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS RoutineTemplate (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  default_policy_json TEXT NOT NULL DEFAULT '{}',
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER
);

CREATE TABLE IF NOT EXISTS StepTemplate (
  id TEXT PRIMARY KEY,
  routine_template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  expected_duration_ms INTEGER,
  trigger_rule_json TEXT NOT NULL DEFAULT '{}',
  sla_json TEXT NOT NULL DEFAULT '{}',
  shift_policy TEXT NOT NULL DEFAULT 'SHIFT_WITH_UPSTREAM',
  required INTEGER NOT NULL DEFAULT 1,
  allow_skip INTEGER NOT NULL DEFAULT 1,
  allow_abort INTEGER NOT NULL DEFAULT 1,
  version INTEGER NOT NULL DEFAULT 1,
  deleted_at INTEGER,
  FOREIGN KEY (routine_template_id) REFERENCES RoutineTemplate(id)
);

CREATE TABLE IF NOT EXISTS RoutineRun (
  id TEXT PRIMARY KEY,
  routine_template_id TEXT NOT NULL,
  start_time_planned INTEGER,
  start_time_actual INTEGER,
  timezone TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  closed_at INTEGER,
  version INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (routine_template_id) REFERENCES RoutineTemplate(id)
);

CREATE TABLE IF NOT EXISTS StepInstance (
  id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL,
  step_template_id TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  planned_start INTEGER,
  planned_end INTEGER,
  due_at INTEGER,
  hard_deadline_at INTEGER,
  expiry_at INTEGER,
  actual_start INTEGER,
  actual_end INTEGER,
  state TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (run_id) REFERENCES RoutineRun(id),
  FOREIGN KEY (step_template_id) REFERENCES StepTemplate(id)
);

CREATE TABLE IF NOT EXISTS ActionEvent (
  id TEXT PRIMARY KEY,
  step_instance_id TEXT,
  ts INTEGER NOT NULL,
  actor TEXT NOT NULL,
  type TEXT NOT NULL,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  idempotency_key TEXT NOT NULL UNIQUE,
  FOREIGN KEY (step_instance_id) REFERENCES StepInstance(id)
);

CREATE TABLE IF NOT EXISTS NotificationReservation (
  id TEXT PRIMARY KEY,
  step_instance_id TEXT NOT NULL,
  platform TEXT NOT NULL,
  platform_notification_id TEXT,
  scheduled_at INTEGER NOT NULL,
  channel TEXT,
  status TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  FOREIGN KEY (step_instance_id) REFERENCES StepInstance(id)
);

CREATE INDEX IF NOT EXISTS idx_stepinstance_run_order ON StepInstance(run_id, order_index);
CREATE INDEX IF NOT EXISTS idx_actionevent_step_ts ON ActionEvent(step_instance_id, ts);
CREATE INDEX IF NOT EXISTS idx_notification_step_status ON NotificationReservation(step_instance_id, status);
