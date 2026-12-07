import { useEffect, useState } from "react";
import {
  isVested,
  meetingOpen,
  money,
  monthLabel,
  MONTHLY_CREDIT,
  requirementsMet,
  useProgram,
  VEST_MONTHS,
} from "@/lib/program";

const SYSTEMS = ["Yardi", "AppFolio", "RealPage"];

export function OperatorApp() {
  const { state, dispatch } = useProgram();
  const [system, setSystem] = useState(state.pms ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (state.pms) setSystem(state.pms);
  }, [state.pms]);
  const leeMet = requirementsMet(state);
  const rows = [
    { name: "Lee", detail: `${leeMet} of 3 · ${money(state.balance)}${isVested(state) ? " · vested" : ""}`, value: state.balance },
    { name: "Garcia", detail: "3 of 3 · $875", value: 875 },
    { name: "Chen", detail: "3 of 3 · $2,100 · vested", value: 2100 },
  ];
  const max = Math.max(...rows.map((row) => row.value), 1);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 lg:px-6">
      <p className="text-sm text-mute">Operator</p>
      <h1 className="mt-1 text-4xl">Overview</h1>
      <p className="mt-2 text-mute">{monthLabel(state.monthIndex)} · Atlanta — Building A</p>
      <p className="mt-2 max-w-xl text-sm text-mute">
        Illustrative demo. The 12 households, balances, and system connection are examples on this device.
      </p>

      {state.notice ? (
        <div className="mt-4 flex items-start justify-between gap-4 rounded-2xl border border-teal bg-panel px-4 py-3 text-sm">
          <p>{state.notice}</p>
          <button type="button" className="shrink-0 text-teal" onClick={() => dispatch({ type: "dismiss" })}>
            Dismiss
          </button>
        </div>
      ) : null}

      <TaskBoard />

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="rounded-3xl border border-line bg-panel p-5">
          <h2 className="text-xl">Building snapshot</h2>
          <dl className="mt-4">
            <Snap label="Households in program" value="12" />
            <Snap label="Earned full credit" value="9" />
            <Snap label="Building savings" value="Above threshold" accent />
            <Snap label="Lee household this month" value={`${leeMet} of 3`} />
          </dl>
          <p className="mt-4 text-sm text-mute">
            Base monthly credit is {money(MONTHLY_CREDIT)}, raised from $40 for future months. Vesting at this
            building is {VEST_MONTHS} months.
          </p>
        </article>

        <article className="rounded-3xl border border-line bg-panel p-5">
          <h2 className="text-xl">Household balances</h2>
          <ul className="mt-4 space-y-4">
            {rows.map((row) => (
              <li key={row.name}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-ivory">{row.name}</span>
                  <span className="text-mute tabular-nums">{row.detail}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-deep">
                  <div
                    className="h-full rounded-full bg-teal"
                    style={{ width: `${Math.round((row.value / max) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </article>

        <MeetingDoor />

        <article className="rounded-3xl border border-line bg-panel p-5">
          <h2 className="text-xl">Rent file</h2>
          <p className="mt-2 text-sm text-mute">
            A pilot reads a rent file exported from Yardi, AppFolio, or RealPage. This demo does not connect
            to those systems. A row for Lee marked paid counts as on-time rent.
          </p>
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!system) {
                setError("Choose the system the file came from.");
                return;
              }
              setError(null);
              dispatch({ type: "pms", system });
            }}
          >
            <label className="block text-sm">
              <span className="text-mute">File source</span>
              <select
                value={system}
                onChange={(event) => setSystem(event.target.value)}
                className="mt-1 w-full rounded-2xl border border-line bg-deep px-4 py-3 text-ivory"
              >
                <option value="">Choose a system…</option>
                {SYSTEMS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <button type="submit" className="min-h-11 rounded-full border border-line px-6 text-sm font-medium text-ivory">
              Save source
            </button>
            {state.pms ? <p className="text-sm text-mute">Source saved: {state.pms}. No live connection.</p> : null}
          </form>
          <label className="mt-4 block text-sm text-mute">
            Rent file (.csv)
            <input
              type="file"
              accept=".csv,text/csv,text/plain"
              className="mt-1 block w-full text-sm text-ivory file:mr-3 file:rounded-full file:border-0 file:bg-teal file:px-4 file:py-2 file:text-sm file:font-semibold file:text-deep"
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                void file.text().then((text) => {
                  const result = leeStatusInFile(text);
                  if (result === "paid") {
                    setError(null);
                    dispatch({ type: "rent-file" });
                  } else if (result === "unpaid") {
                    setError("The file lists Lee, but rent is not marked paid.");
                  } else {
                    setError("No Lee row. Use columns household and status.");
                  }
                });
              }}
            />
          </label>
          <a href="/samples/rent-file.csv" download className="mt-3 inline-block text-sm text-teal">
            Download a sample file
          </a>
          {error ? <p className="mt-2 text-sm text-teal">{error}</p> : null}
          {state.rentPaid ? (
            <p className="mt-2 text-sm text-teal">Lee household is marked on time for this month.</p>
          ) : null}
        </article>

        <article className="rounded-3xl border border-line bg-panel p-5">
          <h2 className="text-xl">Activity</h2>
          {state.activity.length === 0 ? (
            <p className="mt-3 text-sm text-mute">Nothing recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {state.activity.map((line, index) => (
                <li key={`${index}-${line}`} className="border-b border-line pb-3 text-sm text-mute last:border-b-0">
                  {line}
                </li>
              ))}
            </ul>
          )}
          {state.cashouts.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-base text-ivory">Cash-out requests</h3>
              <ul className="mt-2 space-y-2 text-sm text-mute">
                {state.cashouts.map((row, index) => (
                  <li key={`${row.use}-${index}`}>
                    Lee · {money(row.amount)} · {row.use} · in review
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </article>
      </div>
    </div>
  );
}

function TaskBoard() {
  const { state, dispatch } = useProgram();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <article className="mt-8 rounded-3xl border border-line bg-panel p-5">
      <h2 className="text-xl">Task board</h2>
      <p className="mt-2 max-w-2xl text-sm text-mute">
        Residents submit a task from their portal. Approve it to mark it done. New tasks and deletions show
        on the resident task board immediately. This demo stays on this device.
      </p>
      <ul className="mt-5 space-y-3">
        {state.tasks.length === 0 ? (
          <li className="text-sm text-mute">No tasks on the board.</li>
        ) : (
          state.tasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-3 rounded-2xl border border-line bg-ink p-3 sm:flex-row sm:items-center"
            >
              <img
                src={task.proof ?? task.image}
                alt={task.proof ? "Photo submitted with this task" : ""}
                className="h-16 w-full rounded-xl object-cover sm:w-24"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ivory">{task.title}</p>
                {task.body ? <p className="mt-0.5 text-sm text-mute">{task.body}</p> : null}
                <p className="mt-1 text-sm text-teal">
                  {task.status === "approved"
                    ? `Done${task.household ? ` · ${task.household} household` : ""}`
                    : task.status === "submitted"
                      ? `Submitted${task.household ? ` by the ${task.household} household` : ""}`
                      : "Open"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {task.status === "submitted" ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "approve-task", id: task.id })}
                    className="min-h-11 rounded-full bg-teal px-4 text-sm font-semibold text-deep"
                  >
                    Approve
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => dispatch({ type: "delete-task", id: task.id })}
                  className="min-h-11 rounded-full border border-line px-4 text-sm text-ivory"
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
      <form
        className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          if (!title.trim()) {
            setError("Add a task name.");
            return;
          }
          setError(null);
          dispatch({ type: "create-task", title, body });
          setTitle("");
          setBody("");
        }}
      >
        <label className="block text-sm">
          <span className="text-mute">New task</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            placeholder="Task name"
            className="mt-1 w-full rounded-2xl border border-line bg-deep px-4 py-3 text-ivory"
          />
        </label>
        <label className="block text-sm">
          <span className="text-mute">Note</span>
          <input
            value={body}
            onChange={(event) => setBody(event.target.value)}
            maxLength={180}
            placeholder="What the resident does"
            className="mt-1 w-full rounded-2xl border border-line bg-deep px-4 py-3 text-ivory"
          />
        </label>
        <button type="submit" className="min-h-11 rounded-full bg-teal px-6 font-semibold text-deep">
          Add task
        </button>
      </form>
      {error ? <p className="mt-2 text-sm text-teal">{error}</p> : null}
    </article>
  );
}

function MeetingDoor() {
  const { state, dispatch } = useProgram();
  const open = meetingOpen(state.meetingCode, state.meetingCodeUntil);
  const until =
    state.meetingCodeUntil && open
      ? new Date(state.meetingCodeUntil).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
      : null;

  return (
    <article className="rounded-3xl border border-line bg-panel p-5">
      <h2 className="text-xl">Meeting code</h2>
      <p className="mt-2 text-sm text-mute">
        Give this only when the meeting ends. Someone who leaves early does not get it. In this demo the
        code is FE27.
      </p>
      {open && state.meetingCode ? (
        <div className="mt-4">
          <p className="font-display text-5xl tracking-[0.2em] text-ivory">{state.meetingCode}</p>
          <p className="mt-2 text-sm text-teal">Open until {until}. Residents who stayed can enter it.</p>
          <button
            type="button"
            onClick={() => dispatch({ type: "end-code" })}
            className="mt-4 min-h-11 rounded-full border border-line px-5 text-sm text-ivory"
          >
            Close the code
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => dispatch({ type: "post-code" })}
          className="mt-4 min-h-11 rounded-full bg-teal px-5 text-sm font-semibold text-deep"
        >
          Meeting ended — give the code
        </button>
      )}
    </article>
  );
}

function leeStatusInFile(text: string) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length < 2) return "missing";
  const header = lines[0].toLowerCase().split(",").map((cell) => cell.trim());
  const household = header.indexOf("household");
  const status = header.findIndex((cell) => cell === "status" || cell === "rent");
  if (household < 0 || status < 0) return "missing";
  for (const line of lines.slice(1)) {
    const cells = line.split(",").map((cell) => cell.trim());
    if (cells[household]?.toLowerCase() !== "lee") continue;
    const value = cells[status]?.toLowerCase() ?? "";
    if (value === "paid" || value === "on time" || value === "ontime" || value === "on-time") return "paid";
    return "unpaid";
  }
  return "missing";
}

function Snap({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
      <dt className="text-sm text-mute">{label}</dt>
      <dd className={accent ? "text-sm font-medium text-teal" : "text-sm text-ivory tabular-nums"}>{value}</dd>
    </div>
  );
}
