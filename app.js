const template = [
  { title: "Wash face + hands", mins: 3 },
  { title: "Morning log", mins: 5 },
  { title: "Shower", mins: 5 },
  { title: "Brush teeth", mins: 3 },
  { title: "Hydrate", mins: 1 }
];

const state = JSON.parse(localStorage.getItem("micro-alarms-state") || "null") || {
  run: null,
  actionEvents: [],
  undo: null
};

const el = {
  templateList: document.getElementById("template-list"),
  startRun: document.getElementById("start-run"),
  runStatus: document.getElementById("run-status"),
  checkpoint: document.getElementById("checkpoint"),
  runSteps: document.getElementById("run-steps"),
  abortRun: document.getElementById("abort-run"),
  undoAction: document.getElementById("undo-action"),
  eventLog: document.getElementById("event-log")
};

function persist() {
  localStorage.setItem("micro-alarms-state", JSON.stringify(state));
}

function appendEvent(type, payload = {}) {
  state.actionEvents.push({ id: crypto.randomUUID(), at: Date.now(), type, payload });
}

function activeStep() {
  return state.run?.steps.find((s) => s.state === "ACTIVE");
}

function setUndo(snapshot) {
  state.undo = { expiresAt: Date.now() + 15000, snapshot };
}

function commitNonDestructive(mutator, eventType, payload) {
  const before = JSON.parse(JSON.stringify(state.run));
  mutator();
  appendEvent(eventType, payload);
  setUndo(before);
  persist();
  render();
}

function startRun() {
  if (state.run?.status === "ACTIVE") return;
  state.run = {
    id: crypto.randomUUID(),
    status: "ACTIVE",
    startedAt: Date.now(),
    steps: template.map((t, i) => ({
      id: crypto.randomUUID(),
      order: i,
      title: t.title,
      mins: t.mins,
      state: i === 0 ? "ACTIVE" : "PENDING",
      dueAt: Date.now() + t.mins * 60000
    }))
  };
  appendEvent("RUN_STARTED", { runId: state.run.id });
  state.undo = null;
  persist();
  render();
}

function nextStep() {
  const idx = state.run.steps.findIndex((s) => s.state === "ACTIVE");
  if (idx >= 0 && idx < state.run.steps.length - 1) state.run.steps[idx + 1].state = "ACTIVE";
  if (idx === state.run.steps.length - 1) state.run.status = "DONE";
}

function confirmStep(stepId) {
  commitNonDestructive(() => {
    const step = state.run.steps.find((s) => s.id === stepId);
    if (!step || step.state !== "ACTIVE") return;
    step.state = "DONE";
    nextStep();
  }, "STEP_CONFIRMED", { stepId });
}

function snoozeStep(stepId, mins = 2) {
  commitNonDestructive(() => {
    const step = state.run.steps.find((s) => s.id === stepId);
    if (!step || step.state !== "ACTIVE") return;
    step.dueAt += mins * 60000;
  }, "STEP_SNOOZED", { stepId, mins });
}

function skipStep(stepId) {
  commitNonDestructive(() => {
    const step = state.run.steps.find((s) => s.id === stepId);
    if (!step || step.state !== "ACTIVE") return;
    step.state = "SKIPPED";
    nextStep();
  }, "STEP_SKIPPED", { stepId });
}

function abortRun() {
  commitNonDestructive(() => {
    if (!state.run || state.run.status !== "ACTIVE") return;
    state.run.status = "ABORTED";
    state.run.steps.forEach((s) => {
      if (s.state === "PENDING" || s.state === "ACTIVE") s.state = "ABORTED";
    });
  }, "RUN_ABORTED");
}

function undoLastAction() {
  if (!state.undo || state.undo.expiresAt < Date.now()) return;
  state.run = state.undo.snapshot;
  appendEvent("UNDO_APPLIED");
  state.undo = null;
  persist();
  render();
}

function render() {
  el.templateList.innerHTML = template.map((s) => `<li>${s.title} (${s.mins}m)</li>`).join("");

  const run = state.run;
  el.runStatus.textContent = run?.status || "IDLE";
  el.abortRun.disabled = !(run?.status === "ACTIVE");

  const a = activeStep();
  el.checkpoint.textContent = a
    ? `Checkpoint: ${a.title} due ${new Date(a.dueAt).toLocaleTimeString()}`
    : "No active checkpoint.";

  el.runSteps.innerHTML = run
    ? run.steps
        .map((s) => {
          const actions = s.state === "ACTIVE"
            ? `<span class="step-actions">
                <button data-a="done" data-id="${s.id}">done</button>
                <button data-a="snooze" data-id="${s.id}">+2m</button>
                <button data-a="skip" data-id="${s.id}">skip</button>
              </span>`
            : "";
          return `<li><strong>${s.title}</strong> · ${s.state}${actions}</li>`;
        })
        .join("")
    : "<li>No run started.</li>";

  const undoActive = state.undo && state.undo.expiresAt >= Date.now();
  el.undoAction.disabled = !undoActive;
  if (undoActive) {
    const secs = Math.max(1, Math.floor((state.undo.expiresAt - Date.now()) / 1000));
    el.undoAction.textContent = `Undo (${secs}s)`;
  } else {
    el.undoAction.textContent = "Undo last action";
    state.undo = null;
  }

  el.eventLog.innerHTML = state.actionEvents
    .slice(-12)
    .reverse()
    .map((e) => `<li>${new Date(e.at).toLocaleTimeString()} — ${e.type}</li>`)
    .join("") || "<li>No events yet.</li>";
}

el.startRun.addEventListener("click", startRun);
el.abortRun.addEventListener("click", abortRun);
el.undoAction.addEventListener("click", undoLastAction);
el.runSteps.addEventListener("click", (evt) => {
  const btn = evt.target.closest("button[data-a]");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.a;
  if (action === "done") confirmStep(id);
  if (action === "snooze") snoozeStep(id);
  if (action === "skip") skipStep(id);
});

setInterval(render, 1000);
render();
