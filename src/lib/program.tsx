import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
  type ReactNode,
} from "react";

export const VEST_MONTHS = 36;
export const MONTHLY_CREDIT = 55;
const STORAGE_KEY = "fluid-entry-v2";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function monthLabel(index: number) {
  const cursor = 11 + index;
  return `${MONTH_NAMES[cursor % 12]} ${2026 + Math.floor(cursor / 12)}`;
}

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export type CityId = "atlanta" | "boston" | "miami";

export const CITIES: {
  id: CityId;
  short: string;
  place: string;
  building: string;
  /** Pin position in the map viewBox (see MAP_VIEW). */
  mx: number;
  my: number;
  home: boolean;
}[] = [
  {
    id: "atlanta",
    short: "Atlanta",
    place: "Atlanta — Building A",
    building: "Building A",
    mx: 596.3,
    my: 367.4,
    home: true,
  },
  {
    id: "boston",
    short: "Boston",
    place: "Boston — Harborview",
    building: "Harborview",
    mx: 732.9,
    my: 182.4,
    home: false,
  },
  {
    id: "miami",
    short: "Miami",
    place: "Miami — Coastal Place",
    building: "Coastal Place",
    mx: 667,
    my: 491.7,
    home: false,
  },
];

export type Cashout = { use: string; amount: number };

export type TaskStatus = "open" | "submitted" | "approved";

export type BoardTask = {
  id: string;
  title: string;
  body: string;
  image: string;
  alt: string;
  status: TaskStatus;
  household: string | null;
  proof: string | null;
};

const TASK_PHOTOS: { image: string; alt: string }[] = [
  {
    image: "/images/task-grounds.jpg?v=1",
    alt: "A sunny apartment courtyard garden with a watering can and gloves",
  },
  {
    image: "/images/task-hallway.jpg?v=1",
    alt: "A bright apartment hallway with daylight at the far window",
  },
  {
    image: "/images/task-welcome.jpg?v=1",
    alt: "A sunlit apartment doorway with a plant and a basket",
  },
  {
    image: "/images/your-home.jpg?v=apt",
    alt: "A sunlit brick apartment building",
  },
];

export function defaultTasks(): BoardTask[] {
  return [
    {
      id: "grounds",
      title: "Grounds assistance",
      body: "Help with outdoor areas. About 30 minutes.",
      image: TASK_PHOTOS[0].image,
      alt: TASK_PHOTOS[0].alt,
      status: "open",
      household: null,
      proof: null,
    },
    {
      id: "hallway",
      title: "Hallway cleanup",
      body: "Sweep and tidy the shared hallway.",
      image: TASK_PHOTOS[1].image,
      alt: TASK_PHOTOS[1].alt,
      status: "approved",
      household: "Garcia",
      proof: null,
    },
    {
      id: "welcome",
      title: "Welcome a new neighbor",
      body: "Non-physical option. Introduce yourself and note it here.",
      image: TASK_PHOTOS[2].image,
      alt: TASK_PHOTOS[2].alt,
      status: "open",
      household: null,
      proof: null,
    },
  ];
}

const MEETING_CODE = "FE27";
const MEETING_WINDOW_MS = 2 * 60 * 60 * 1000;

export function meetingOpen(
  code: string | null,
  until: number | null,
  now = Date.now(),
) {
  return Boolean(code && until && until > now);
}

export type Persisted = {
  balance: number;
  monthsCompleted: number;
  monthIndex: number;
  rentPaid: boolean;
  meetingAttended: boolean;
  taskDone: boolean;
  groundsDone: boolean;
  welcomeDone: boolean;
  pms: string | null;
  city: CityId | null;
  cashouts: Cashout[];
  activity: string[];
  tasks: BoardTask[];
  meetingCode: string | null;
  meetingCodeUntil: number | null;
};

export type ProgramState = Persisted & { notice: string | null };

const initialPersisted: Persisted = {
  balance: 1240,
  monthsCompleted: 22,
  monthIndex: 0,
  rentPaid: false,
  meetingAttended: false,
  taskDone: false,
  groundsDone: false,
  welcomeDone: false,
  pms: null,
  city: null,
  cashouts: [],
  activity: ["Illustrative ledger opened for Atlanta — Building A."],
  tasks: defaultTasks(),
  meetingCode: null,
  meetingCodeUntil: null,
};

function requirementsReady(s: Persisted) {
  return s.rentPaid && s.meetingAttended && s.taskDone;
}

function closeIfReady(s: Persisted): Persisted {
  if (!requirementsReady(s)) return s;
  return {
    ...s,
    balance: s.balance + MONTHLY_CREDIT,
    monthsCompleted: s.monthsCompleted + 1,
    monthIndex: s.monthIndex + 1,
    rentPaid: false,
    meetingAttended: false,
    taskDone: false,
    groundsDone: false,
    welcomeDone: false,
    tasks: resetTasksForNewMonth(s.tasks),
    meetingCode: null,
    meetingCodeUntil: null,
  };
}

function resetTasksForNewMonth(tasks: BoardTask[]): BoardTask[] {
  return tasks.map((task) =>
    task.household === "Lee" || task.status === "submitted"
      ? { ...task, status: "open", household: null, proof: null }
      : task,
  );
}

function sanitizeTasks(raw: unknown, legacy: { groundsDone?: boolean; welcomeDone?: boolean }): BoardTask[] {
  if (!Array.isArray(raw)) {
    const tasks = defaultTasks();
    if (legacy.groundsDone) {
      const grounds = tasks.find((task) => task.id === "grounds");
      if (grounds) {
        grounds.status = "approved";
        grounds.household = "Lee";
      }
    }
    if (legacy.welcomeDone) {
      const welcome = tasks.find((task) => task.id === "welcome");
      if (welcome) {
        welcome.status = "approved";
        welcome.household = "Lee";
      }
    }
    return tasks;
  }
  return raw
    .flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const row = item as Partial<BoardTask>;
      if (typeof row.id !== "string" || typeof row.title !== "string" || !row.title.trim()) return [];
      const status: TaskStatus =
        row.status === "submitted" || row.status === "approved" ? row.status : "open";
      const fallback = TASK_PHOTOS[0];
      const image =
        typeof row.image === "string" && row.image.startsWith("/images/") ? row.image : fallback.image;
      return [
        {
          id: row.id.slice(0, 40),
          title: row.title.trim().slice(0, 80),
          body: typeof row.body === "string" ? row.body.trim().slice(0, 180) : "",
          image,
          alt: typeof row.alt === "string" && row.alt.trim() ? row.alt.trim().slice(0, 160) : fallback.alt,
          status,
          household:
            typeof row.household === "string" && row.household.trim() ? row.household.trim().slice(0, 40) : null,
          proof: validProof(row.proof),
        },
      ];
    })
    .slice(0, 24);
}

function validProof(value: unknown) {
  return typeof value === "string" &&
    value.startsWith("data:image/jpeg;base64,") &&
    value.length < 150_000
    ? value
    : null;
}

function clamp(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, Math.round(value)))
    : fallback;
}

function sanitize(data: Partial<Persisted> | null | undefined): Persisted {
  const rawCity = data?.city as string | null | undefined;
  const city = rawCity === "springfield" ? "atlanta" : rawCity;
  const cashouts = Array.isArray(data?.cashouts)
    ? data.cashouts
        .filter(
          (row): row is Cashout =>
            !!row &&
            typeof row.use === "string" &&
            typeof row.amount === "number" &&
            row.amount > 0,
        )
        .slice(0, 20)
    : [];
  const activity = Array.isArray(data?.activity)
    ? data.activity.filter((line): line is string => typeof line === "string").slice(0, 12)
    : initialPersisted.activity;
  return closeIfReady({
    balance: clamp(data?.balance, 0, 1_000_000, initialPersisted.balance),
    monthsCompleted: clamp(data?.monthsCompleted, 0, 600, initialPersisted.monthsCompleted),
    monthIndex: clamp(data?.monthIndex, 0, 600, initialPersisted.monthIndex),
    rentPaid: Boolean(data?.rentPaid),
    meetingAttended: Boolean(data?.meetingAttended),
    taskDone: Boolean(data?.taskDone),
    groundsDone: Boolean(data?.groundsDone),
    welcomeDone: Boolean(data?.welcomeDone),
    pms: typeof data?.pms === "string" && data.pms ? data.pms : null,
    city: city === "atlanta" || city === "boston" || city === "miami" ? city : null,
    cashouts,
    activity,
    tasks: sanitizeTasks(data?.tasks, {
      groundsDone: Boolean(data?.groundsDone),
      welcomeDone: Boolean(data?.welcomeDone),
    }),
    meetingCode:
      typeof data?.meetingCode === "string" && data.meetingCode.toUpperCase() === MEETING_CODE
        ? MEETING_CODE
        : null,
    meetingCodeUntil:
      typeof data?.meetingCodeUntil === "number" && Number.isFinite(data.meetingCodeUntil)
        ? data.meetingCodeUntil
        : null,
  });
}

type Action =
  | { type: "hydrate"; data: Partial<Persisted> }
  | { type: "pay" }
  | { type: "attend" }
  | { type: "submit-task"; id: string; proof: string }
  | { type: "check-in"; code: string }
  | { type: "post-code" }
  | { type: "end-code" }
  | { type: "rent-file" }
  | { type: "approve-task"; id: string }
  | { type: "create-task"; title: string; body: string }
  | { type: "delete-task"; id: string }
  | { type: "city"; id: CityId }
  | { type: "pms"; system: string }
  | { type: "cash"; use: string; amount: number }
  | { type: "dismiss" };

function apply(state: ProgramState, draft: Persisted, log: string): ProgramState {
  const closed = closeIfReady(draft);
  const didClose = closed.monthsCompleted !== draft.monthsCompleted;
  const prevMonth = monthLabel(state.monthIndex);
  const vestedNow = closed.monthsCompleted >= VEST_MONTHS;
  const activity = [
    ...(didClose
      ? [
          `${prevMonth} complete — ${money(MONTHLY_CREDIT)} added to the Lee household.`,
        ]
      : []),
    log,
    ...state.activity,
  ].slice(0, 12);
  return {
    ...closed,
    activity,
    notice: didClose
      ? `Welcome to ${monthLabel(closed.monthIndex)}. ${prevMonth} is complete — ${money(MONTHLY_CREDIT)} added. Vesting is now ${closed.monthsCompleted} of ${VEST_MONTHS} months${vestedNow ? ". Credits are vested." : "."}`
      : state.notice,
  };
}

function reducer(state: ProgramState, action: Action): ProgramState {
  switch (action.type) {
    case "hydrate":
      return { ...sanitize(action.data), notice: null };
    case "dismiss":
      return { ...state, notice: null };
    case "pay":
      if (state.rentPaid) return state;
      return apply(state, { ...state, rentPaid: true }, "Rent marked on time for the Lee household.");
    case "attend":
      if (state.meetingAttended) return state;
      return apply(
        state,
        { ...state, meetingAttended: true },
        "Resident meeting marked attended for the Lee household.",
      );
    case "submit-task": {
      const task = state.tasks.find((item) => item.id === action.id);
      const proof = validProof(action.proof);
      if (!task || task.status !== "open" || !proof) {
        return proof
          ? state
          : { ...state, notice: "Add a photo of the finished task before submitting." };
      }
      return {
        ...state,
        tasks: state.tasks.map((item) =>
          item.id === action.id ? { ...item, status: "submitted", household: "Lee", proof } : item,
        ),
        activity: [
          `${task.title} submitted by the Lee household, with a photo. Waiting for approval.`,
          ...state.activity,
        ].slice(0, 12),
        notice: `${task.title} was submitted with a photo. It counts for the month after the operator approves it.`,
      };
    }
    case "check-in": {
      if (state.meetingAttended) return state;
      if (!meetingOpen(state.meetingCode, state.meetingCodeUntil)) {
        return { ...state, notice: "The meeting code is not open. It is given at the end of the meeting." };
      }
      if (action.code.trim().toUpperCase() !== state.meetingCode) {
        return { ...state, notice: "That is not the meeting code." };
      }
      return apply(
        state,
        { ...state, meetingAttended: true },
        "Lee household checked in at the resident meeting.",
      );
    }
    case "post-code": {
      return {
        ...state,
        meetingCode: MEETING_CODE,
        meetingCodeUntil: Date.now() + MEETING_WINDOW_MS,
        notice: "Meeting ended. The code is open for two hours, or until you close it.",
      };
    }
    case "end-code":
      return {
        ...state,
        meetingCode: null,
        meetingCodeUntil: null,
        notice: "The meeting code is closed.",
      };
    case "rent-file":
      if (state.rentPaid) return state;
      return apply(
        state,
        { ...state, rentPaid: true },
        "Rent file marked the Lee household on time.",
      );
    case "approve-task": {
      const task = state.tasks.find((item) => item.id === action.id);
      if (!task || task.status !== "submitted") return state;
      const forLee = task.household === "Lee";
      return apply(
        state,
        {
          ...state,
          tasks: state.tasks.map((item) =>
            item.id === action.id ? { ...item, status: "approved" } : item,
          ),
          taskDone: state.taskDone || forLee,
          groundsDone: state.groundsDone || (forLee && task.id === "grounds"),
          welcomeDone: state.welcomeDone || (forLee && task.id === "welcome"),
        },
        forLee
          ? `${task.title} approved for the Lee household.`
          : `${task.title} marked done.`,
      );
    }
    case "create-task": {
      const title = action.title.trim().slice(0, 80);
      if (!title) return state;
      const photo = TASK_PHOTOS[state.tasks.length % TASK_PHOTOS.length];
      const task: BoardTask = {
        id: `t-${Date.now().toString(36)}`,
        title,
        body: action.body.trim().slice(0, 180),
        image: photo.image,
        alt: photo.alt,
        status: "open",
        household: null,
        proof: null,
      };
      return {
        ...state,
        tasks: [...state.tasks, task],
        activity: [`Task added: ${title}.`, ...state.activity].slice(0, 12),
        notice: `${title} is on the resident task board.`,
      };
    }
    case "delete-task": {
      const task = state.tasks.find((item) => item.id === action.id);
      if (!task) return state;
      const tasks = state.tasks.filter((item) => item.id !== action.id);
      const leeStillApproved = tasks.some((item) => item.status === "approved" && item.household === "Lee");
      return {
        ...state,
        tasks,
        taskDone: leeStillApproved,
        groundsDone: task.id === "grounds" ? false : state.groundsDone,
        welcomeDone: task.id === "welcome" ? false : state.welcomeDone,
        activity: [`Task removed: ${task.title}.`, ...state.activity].slice(0, 12),
        notice: `${task.title} was removed from the resident task board.`,
      };
    }
    case "city":
      return { ...state, city: action.id };
    case "pms": {
      if (!action.system || state.pms === action.system) return state;
      return {
        ...state,
        pms: action.system,
        notice: `${action.system} saved as the rent-file source. Load a file to mark rent. Nothing connects to that system.`,
      };
    }
    case "cash": {
      if (state.monthsCompleted < VEST_MONTHS) return state;
      const amount = Math.round(action.amount);
      if (!action.use || amount <= 0 || amount > state.balance) return state;
      return {
        ...state,
        balance: state.balance - amount,
        cashouts: [...state.cashouts, { use: action.use, amount }],
        activity: [
          `Cash-out requested: ${money(amount)} for ${action.use.toLowerCase()}.`,
          ...state.activity,
        ].slice(0, 12),
        notice: `Example request saved on this device for ${money(amount)} toward ${action.use.toLowerCase()}. Nothing is sent, and no cash is issued.`,
      };
    }
    default:
      return state;
  }
}

const ProgramContext = createContext<{
  state: ProgramState;
  dispatch: (action: Action) => void;
} | null>(null);

export function ProgramProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { ...initialPersisted, notice: null });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) dispatch({ type: "hydrate", data: JSON.parse(raw) as Partial<Persisted> });
    } catch {
      /* keep the starting household */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const { notice: _notice, ...persisted } = state;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      try {
        localStorage.removeItem("fluid-entry-v1");
        localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
      } catch {
        /* this device is full; the demo still runs for this visit */
      }
    }
  }, [state, ready]);

  return (
    <ProgramContext.Provider value={{ state, dispatch }}>{children}</ProgramContext.Provider>
  );
}

export function useProgram() {
  const ctx = useContext(ProgramContext);
  if (!ctx) throw new Error("useProgram must be used within ProgramProvider");
  return ctx;
}

export function requirementsMet(s: Persisted) {
  return [s.rentPaid, s.meetingAttended, s.taskDone].filter(Boolean).length;
}

export function isVested(s: Pick<Persisted, "monthsCompleted">) {
  return s.monthsCompleted >= VEST_MONTHS;
}

export function cityNote(id: CityId, s: Persisted) {
  const bal = money(s.balance);
  const clock = `${s.monthsCompleted} of ${VEST_MONTHS} months`;
  if (id === "atlanta") {
    return `Your current building. An approved transfer would carry the ${bal} balance and the ${clock} vesting clock. You would not start over.`;
  }
  if (id === "boston") {
    return `Approved transfer to Harborview keeps the full ${bal} balance and the original vesting date. Earning would continue from month ${s.monthsCompleted + 1} toward ${VEST_MONTHS}.`;
  }
  return `Same rules at Coastal Place. The household balance (${bal}) and vesting clock (${clock}) move with you. After vesting, a cash-out can be requested from any building in the network.`;
}
