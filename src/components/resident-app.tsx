import { Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  CircleHelp,
  Home,
  ListChecks,
  Megaphone,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { NetworkMap } from "@/components/network-map";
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

type ViewId = "home" | "tasks" | "updates" | "guide" | "network" | "cash";

const NAV: { id: ViewId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "updates", label: "Updates", icon: Megaphone },
  { id: "guide", label: "Guide", icon: CircleHelp },
  { id: "network", label: "Network", icon: ArrowLeftRight },
  { id: "cash", label: "Cash", icon: Wallet },
];

export function ResidentApp() {
  const [view, setView] = useState<ViewId>("home");
  const { state, dispatch } = useProgram();
  const vested = isVested(state);
  const pct = Math.min(100, Math.round((state.monthsCompleted / VEST_MONTHS) * 100));

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 pt-6 pb-36 lg:grid-cols-[13rem_1fr] lg:px-6 lg:pb-16">
      <nav className="hidden lg:block" aria-label="Resident">
        <div className="sticky top-24 flex flex-col gap-1">
          <p className="px-3 pb-2 text-xs tracking-wide text-mute uppercase">Lee household</p>
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={
                view === item.id
                  ? "flex items-center gap-3 rounded-2xl bg-panel px-3 py-3 text-left text-sm font-medium text-teal"
                  : "flex items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm text-mute hover:bg-panel hover:text-ivory"
              }
            >
              <item.icon aria-hidden className="size-4" />
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="min-w-0">
        {state.notice ? (
          <div className="mb-4 flex items-start justify-between gap-4 rounded-2xl border border-teal bg-panel px-4 py-3 text-sm text-ivory">
            <p>{state.notice}</p>
            <button type="button" className="shrink-0 text-teal" onClick={() => dispatch({ type: "dismiss" })}>
              Dismiss
            </button>
          </div>
        ) : null}

        {view === "home" ? (
          <section>
            <p className="text-sm text-mute">Atlanta — Building A</p>
            <h1 className="mt-1 text-4xl text-ivory">{monthLabel(state.monthIndex)}</h1>
            <p className="mt-2 text-mute">Lee household</p>

            <figure className="relative mt-6 overflow-hidden rounded-3xl border border-line">
              <img
                src="/images/your-home.jpg?v=apt"
                alt="A sunlit brick apartment building with shared entrances and small balconies, an illustration of this household’s home"
                className="h-64 w-full object-cover sm:h-80"
              />
              <figcaption className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 rounded-2xl border border-line bg-ink/92 px-4 py-3 sm:right-auto sm:max-w-xs">
                <div>
                  <p className="text-xs tracking-widest text-mute uppercase">Your home</p>
                  <p className="mt-0.5 text-sm text-ivory">Atlanta — Building A</p>
                </div>
                <p className="text-xs text-mute">Illustrative</p>
              </figcaption>
            </figure>

            <div className="mt-6 rounded-3xl border border-line bg-ink p-6">
              <p className="text-xs tracking-widest text-mute uppercase">Credit balance</p>
              <p className="mt-2 font-display text-5xl tracking-tight text-ivory tabular-nums">
                {money(state.balance)}
              </p>
              <p className="mt-2 text-sm text-teal">
                {state.monthsCompleted} of {VEST_MONTHS} months · {vested ? "Vested" : "Not yet vested"}
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-deep" aria-hidden>
                <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <h2 className="mt-8 text-xl text-ivory">This month</h2>
            <p className="mt-1 text-sm text-mute">
              All three close the month and add {money(MONTHLY_CREDIT)}. {requirementsMet(state)} of 3 done.
            </p>
            <div className="mt-4 rounded-3xl border border-line bg-panel px-4">
              <StatusRow
                label="Pay rent on time"
                done={state.rentPaid}
                detail={state.rentPaid ? "Paid on time" : "Waiting on the rent file"}
              />
              <StatusRow
                label="Attend resident meeting"
                done={state.meetingAttended}
                detail={
                  state.meetingAttended
                    ? "Checked in"
                    : meetingOpen(state.meetingCode, state.meetingCodeUntil)
                      ? "Enter the meeting code"
                      : "Stay until the end"
                }
              />
              <StatusRow
                label="Complete one stewardship task"
                done={state.taskDone}
                detail={
                  state.taskDone
                    ? "Approved"
                    : state.tasks.some((task) => task.status === "submitted" && task.household === "Lee")
                      ? "Waiting for approval"
                      : "Not submitted"
                }
              />
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-start">
              {!state.meetingAttended ? <MeetingCheckIn /> : null}
              {!state.taskDone ? (
                <button
                  type="button"
                  onClick={() => setView("tasks")}
                  className="min-h-11 rounded-full border border-line px-6 font-medium text-ivory"
                >
                  Open task board
                </button>
              ) : null}
            </div>
          </section>
        ) : null}

        {view === "tasks" ? (
          <section>
            <p className="text-sm text-mute">Building</p>
            <h1 className="mt-1 text-4xl">Task board</h1>
            <p className="mt-3 max-w-xl text-sm text-mute">
              Shared with everyone in the building. Submit a task and the operator approves it. One approved
              stewardship task counts for the month. Pictures are illustrative.
            </p>
            <div className="mt-6 grid gap-3">
              {state.tasks.length === 0 ? (
                <p className="text-sm text-mute">No tasks on the board yet.</p>
              ) : (
                state.tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    title={task.title}
                    body={task.body}
                    image={task.image}
                    alt={task.alt}
                    status={task.status}
                    household={task.household}
                    onSubmit={(proof) => dispatch({ type: "submit-task", id: task.id, proof })}
                  />
                ))
              )}
            </div>
          </section>
        ) : null}

        {view === "updates" ? (
          <section>
            <p className="text-sm text-mute">Community</p>
            <h1 className="mt-1 text-4xl">Announcements</h1>
            <div className="mt-6 grid gap-3">
              <article className="overflow-hidden rounded-3xl border border-line bg-panel">
                <img
                  src="/images/updates-meeting.jpg?v=1"
                  alt="A sunlit community room set with chairs, coffee, and cookies for a resident meeting"
                  className="h-48 w-full object-cover sm:h-56"
                />
                <div className="p-5">
                  <h2 className="text-lg">Monthly resident meeting</h2>
                  <p className="mt-1 text-sm text-teal">Thursday, December 12 · 6:00 PM · Community room</p>
                  <p className="mt-3 text-sm text-mute">
                    The meeting code is given at the end. You only get it if you stay. Enter it here.
                  </p>
                  {!state.meetingAttended ? (
                    <MeetingCheckIn />
                  ) : (
                    <p className="mt-3 text-sm font-medium text-teal">Checked in</p>
                  )}
                </div>
              </article>
              <article className="overflow-hidden rounded-3xl border border-line bg-panel">
                <img
                  src="/images/updates-cleanup.jpg?v=1"
                  alt="A sunny apartment courtyard set up for a morning cleanup, with rakes and garden beds"
                  className="h-48 w-full object-cover sm:h-56"
                />
                <div className="p-5">
                  <h2 className="text-lg">Holiday cleanup day</h2>
                  <p className="mt-1 text-sm text-teal">Saturday, December 14 · 10:00 AM – 12:00 PM</p>
                  <p className="mt-3 text-sm text-mute">Counts as a stewardship task. Sign up on the task board.</p>
                </div>
              </article>
            </div>
            <h2 className="mt-8 text-xl">Local community events</h2>
            <p className="mt-1 text-sm text-mute">Updated each week for this building’s city. Pictures are illustrative.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <article className="overflow-hidden rounded-3xl border border-line bg-panel">
                <img
                  src="/images/updates-movie.jpg?v=1"
                  alt="A bright library room set for a family movie, with chairs and popcorn"
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="text-lg">Free family movie night</h3>
                  <p className="mt-1 text-sm text-teal">Friday, December 13 · Atlanta Public Library</p>
                  <p className="mt-3 text-sm text-mute">Holiday classic with free popcorn. Open to all ages.</p>
                </div>
              </article>
              <article className="overflow-hidden rounded-3xl border border-line bg-panel">
                <img
                  src="/images/updates-tree.jpg?v=1"
                  alt="A town square Christmas tree lit with warm lights, and a cocoa stand"
                  className="h-44 w-full object-cover"
                />
                <div className="p-5">
                  <h3 className="text-lg">Community tree lighting</h3>
                  <p className="mt-1 text-sm text-teal">Saturday, December 14 · Town Square</p>
                  <p className="mt-3 text-sm text-mute">Hot cocoa, carols, and a visit from Santa. Free and open to everyone.</p>
                </div>
              </article>
            </div>
          </section>
        ) : null}

        {view === "guide" ? (
          <section>
            <p className="text-sm text-mute">Program</p>
            <h1 className="mt-1 text-4xl">How it works</h1>
            <div className="mt-6 grid gap-3">
              <article className="rounded-3xl border border-line bg-panel p-5">
                <h2 className="text-xl">These are contractual credits, not ownership.</h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-mute">
                  <p>You do not receive any ownership interest or claim on the property. Credits do not change your lease or rent.</p>
                  <p>
                    This portal is an illustrative demo. The Lee household, the balance, and the buildings are examples. Actions stay on this device and are not sent to a housing provider.
                  </p>
                  <p>
                    Each month your household can earn credits by paying rent on time, attending the resident meeting, and completing one stewardship task.
                  </p>
                  <p>
                    Credits vest after 3 or 5 years, set by the housing provider. This building uses {VEST_MONTHS} months. Once vested, you can request cash for approved uses such as moving costs, education, or debt reduction.
                  </p>
                </div>
              </article>
              <article className="rounded-3xl border border-line bg-panel p-5">
                <h2 className="text-xl">Common questions</h2>
                <dl className="mt-4 space-y-4 text-sm">
                  <div>
                    <dt className="font-medium text-ivory">What happens if I move before vesting?</dt>
                    <dd className="mt-1 text-mute">
                      Credits are generally forfeited if you leave before the vesting period ends. After vesting you can cash out.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ivory">Do credits affect my rent?</dt>
                    <dd className="mt-1 text-mute">No. Credits are contractual only and do not change your rent amount or lease terms.</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-ivory">What if I move to another building in the network?</dt>
                    <dd className="mt-1 text-mute">Credits can follow your household to another participating building. The vesting clock does not restart.</dd>
                  </div>
                </dl>
              </article>
            </div>
          </section>
        ) : null}

        {view === "network" ? (
          <section>
            <p className="text-sm text-mute">Network</p>
            <h1 className="mt-1 text-4xl">Portability</h1>
            <p className="mt-3 max-w-xl text-sm text-mute">
              If you transfer to another building in the network, your credit balance and original vesting clock stay with your household.
            </p>
            <div className="mt-6">
              <NetworkMap />
            </div>
          </section>
        ) : null}

        {view === "cash" ? <CashOut /> : null}
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-md lg:hidden"
        aria-label="Resident"
      >
        <div className="mx-auto grid max-w-lg grid-cols-6">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={
                view === item.id
                  ? "flex min-h-16 flex-col items-center justify-center gap-1 text-teal"
                  : "flex min-h-16 flex-col items-center justify-center gap-1 text-mute"
              }
            >
              <item.icon aria-hidden className="size-4" />
              <span className="text-xs">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
      <p className="sr-only">
        <Link to="/">Back to the Fluid Entry site</Link>
      </p>
    </div>
  );
}

function MeetingCheckIn() {
  const { state, dispatch } = useProgram();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const open = meetingOpen(state.meetingCode, state.meetingCodeUntil);

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!meetingOpen(state.meetingCode, state.meetingCodeUntil)) {
          setError("The meeting code is not open yet.");
          return;
        }
        if (code.trim().toUpperCase() !== state.meetingCode) {
          setError("That is not the meeting code.");
          return;
        }
        setError(null);
        dispatch({ type: "check-in", code: code.trim().toUpperCase() });
      }}
    >
      <label className="text-sm text-mute">
        Meeting code
        <input
          value={code}
          onChange={(event) =>
            setCode(event.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).toUpperCase())
          }
          autoComplete="off"
          autoCapitalize="characters"
          placeholder="Code"
          className="mt-1 w-36 rounded-2xl border border-line bg-deep px-4 py-3 text-ivory tracking-widest"
        />
      </label>
      <button
        type="submit"
        disabled={!open || code.length !== 4}
        className="min-h-11 w-fit rounded-full bg-teal px-5 text-sm font-semibold text-deep disabled:opacity-40"
      >
        Check in
      </button>
      {error ? <p className="text-sm text-teal">{error}</p> : null}
      {!open ? <p className="text-sm text-mute">No meeting code yet. It is given at the end.</p> : null}
    </form>
  );
}

function StatusRow({ label, done, detail }: { label: string; done: boolean; detail: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-line py-3 last:border-b-0">
      <span className="text-sm text-ivory">{label}</span>
      <span className={done ? "text-sm font-medium text-teal" : "text-sm text-mute"}>{detail}</span>
    </div>
  );
}

function TaskCard({
  title,
  body,
  image,
  alt,
  status,
  household,
  onSubmit,
}: {
  title: string;
  body: string;
  image: string;
  alt: string;
  status: "open" | "submitted" | "approved";
  household: string | null;
  onSubmit: (proof: string) => void;
}) {
  const [proof, setProof] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-panel">
      <img src={image} alt={alt} className="h-48 w-full object-cover sm:h-56" />
      <div className="p-5">
        <h2 className="text-lg">{title}</h2>
        {body ? <p className="mt-1 text-sm text-mute">{body}</p> : null}
        {status === "approved" ? (
          <p className="mt-3 text-sm font-medium text-teal">
            Done{household ? ` · ${household} household` : ""}
          </p>
        ) : status === "submitted" ? (
          <p className="mt-3 text-sm font-medium text-teal">Waiting for approval</p>
        ) : (
          <form
            className="mt-4 space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!proof) {
                setError("Add a photo of the finished task.");
                return;
              }
              onSubmit(proof);
            }}
          >
            <label className="block text-sm text-mute">
              Photo of the finished task
              <input
                type="file"
                accept="image/*"
                className="mt-1 block w-full text-sm text-ivory file:mr-3 file:rounded-full file:border-0 file:bg-teal file:px-4 file:py-2 file:text-sm file:font-semibold file:text-deep"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  setError(null);
                  setProof(null);
                  if (!file) return;
                  void compressPhoto(file)
                    .then(setProof)
                    .catch(() => setError("That photo could not be read. Try another."));
                }}
              />
            </label>
            {proof ? (
              <img src={proof} alt="Preview of the task photo" className="h-28 w-40 rounded-xl object-cover" />
            ) : null}
            {error ? <p className="text-sm text-teal">{error}</p> : null}
            <button
              type="submit"
              disabled={!proof}
              className="min-h-11 rounded-full bg-teal px-5 text-sm font-semibold text-deep disabled:opacity-40"
            >
              Submit task
            </button>
          </form>
        )}
      </div>
    </article>
  );
}

function compressPhoto(file: File) {
  return new Promise<string>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 640;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("no canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    img.src = url;
  });
}

const USES = ["Moving costs", "Education", "Debt reduction"];

function CashOut() {
  const { state, dispatch } = useProgram();
  const vested = isVested(state);
  const [use, setUse] = useState(USES[0]);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!vested) {
    return (
      <section>
        <p className="text-sm text-mute">Credits</p>
        <h1 className="mt-1 text-4xl">Cash out</h1>
        <article className="mt-6 rounded-3xl border border-line bg-panel p-5">
          <h2 className="text-xl">Not yet available</h2>
          <p className="mt-2 text-sm leading-relaxed text-mute">
            Your household is not yet vested. Credits become eligible after the full vesting period set by
            your housing provider — {VEST_MONTHS} months at this building. You are at {state.monthsCompleted}.
          </p>
        </article>
      </section>
    );
  }

  return (
    <section>
      <p className="text-sm text-mute">Credits</p>
      <h1 className="mt-1 text-4xl">Cash out</h1>
      <p className="mt-3 max-w-xl text-sm text-mute">
        Vested balance {money(state.balance)}. Request cash for an approved use. In this demo the request stays
        on this device — no cash is sent, and a housing provider does not review it.
      </p>
      <form
        className="mt-6 max-w-md space-y-4 rounded-3xl border border-line bg-panel p-5"
        onSubmit={(event) => {
          event.preventDefault();
          const value = Number(amount);
          if (!Number.isFinite(value) || value <= 0) {
            setError("Enter an amount greater than zero.");
            return;
          }
          if (value > state.balance) {
            setError(`Amount cannot exceed ${money(state.balance)}.`);
            return;
          }
          setError(null);
          dispatch({ type: "cash", use, amount: value });
          setAmount("");
        }}
      >
        <label className="block text-sm">
          <span className="text-mute">Approved use</span>
          <select
            value={use}
            onChange={(event) => setUse(event.target.value)}
            className="mt-2 w-full rounded-2xl border border-line bg-deep px-4 py-3 text-ivory"
          >
            {USES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-mute">Amount</span>
          <input
            inputMode="numeric"
            value={amount}
            onChange={(event) => setAmount(event.target.value.replace(/[^\d]/g, ""))}
            className="mt-2 w-full rounded-2xl border border-line bg-deep px-4 py-3 text-ivory tabular-nums"
            placeholder="0"
          />
        </label>
        {error ? <p className="text-sm text-teal">{error}</p> : null}
        <button type="submit" className="min-h-11 rounded-full bg-teal px-6 font-semibold text-deep">
          Submit request
        </button>
      </form>
      {state.cashouts.length > 0 ? (
        <ul className="mt-6 space-y-2 text-sm text-mute">
          {state.cashouts.map((row, index) => (
            <li key={`${row.use}-${index}`}>
              {money(row.amount)} · {row.use} · in review
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
