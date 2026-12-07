import { ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import { MAP_VIEW, US_INSETS, US_STATES } from "@/components/us-states";
import { CITIES, cityNote, isVested, money, useProgram, VEST_MONTHS, type CityId } from "@/lib/program";

const STATE_FOR: Record<CityId, string> = {
  atlanta: "Georgia",
  boston: "Massachusetts",
  miami: "Florida",
};

const CITY_BY_STATE: Record<string, CityId> = {
  Georgia: "atlanta",
  Massachusetts: "boston",
  Florida: "miami",
};

const LABEL_CLASS: Record<CityId, string> = {
  atlanta: "top-1/2 right-full mr-2 -translate-y-1/2",
  boston: "bottom-full left-1/2 mb-2 -translate-x-1/2",
  miami: "top-full left-1/2 mt-2 -translate-x-1/2",
};

const HOME = CITIES.find((city) => city.home)!;

export function NetworkMap() {
  const { state, dispatch } = useProgram();
  const [hover, setHover] = useState<CityId | null>(null);
  const active = CITIES.find((city) => city.id === state.city) ?? HOME;
  const highlight = STATE_FOR[active.id];
  const remaining = Math.max(0, VEST_MONTHS - state.monthsCompleted);
  const vested = isVested(state);
  const pct = Math.min(100, Math.round((state.monthsCompleted / VEST_MONTHS) * 100));
  const choose = (id: CityId) => dispatch({ type: "city", id });

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(17.5rem,0.9fr)]">
      <div className="order-2 rounded-3xl border border-line bg-deep p-3 sm:p-4 lg:order-1 lg:row-span-2">
        <div className="mb-3 flex items-baseline justify-between gap-3 px-1">
          <p className="text-sm text-ivory">Where a balance can move</p>
          <p className="text-xs text-mute">3 buildings</p>
        </div>
        <div className="relative">
          <svg
            viewBox={`0 0 ${MAP_VIEW.w} ${MAP_VIEW.h}`}
            className="block h-auto w-full"
            role="img"
            aria-label="United States map of participating buildings"
          >
            <InsetFrames />
            {US_STATES.filter((shape) => shape.name !== "Puerto Rico").map((shape) => {
              const cityId = CITY_BY_STATE[shape.name];
              const tone = landTone(shape.name, highlight, hover);
              return (
                <path
                  key={shape.name}
                  d={shape.d}
                  style={landPaint(tone, Boolean(cityId))}
                  onClick={cityId ? () => choose(cityId) : undefined}
                  onMouseEnter={cityId ? () => setHover(cityId) : undefined}
                  onMouseLeave={cityId ? () => setHover(null) : undefined}
                />
              );
            })}
            {US_INSETS.map((shape) => (
              <path
                key={shape.name}
                d={shape.d}
                transform={shape.name === "Hawaii" ? HAWAII_TRANSFORM : undefined}
                vectorEffect={shape.name === "Hawaii" ? "non-scaling-stroke" : undefined}
                style={landPaint("plain", false)}
              />
            ))}
          </svg>
          <p className="pointer-events-none absolute top-2 left-2 z-10 max-w-[9rem] truncate rounded-full border border-line bg-ink px-3 py-1.5 text-xs text-ivory sm:hidden">
            {active.short}
          </p>
          {CITIES.map((city) => {
            const on = active.id === city.id;
            return (
              <button
                key={city.id}
                type="button"
                aria-label={city.place}
                aria-pressed={on}
                onClick={() => choose(city.id)}
                onMouseEnter={() => setHover(city.id)}
                onMouseLeave={() => setHover(null)}
                className="absolute z-10 size-11 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(city.mx / MAP_VIEW.w) * 100}%`, top: `${(city.my / MAP_VIEW.h) * 100}%` }}
              >
                <span
                  className={
                    "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 " +
                    (on
                      ? "size-3.5 border-ivory bg-teal ring-4 ring-teal/40"
                      : city.home
                        ? "size-3 border-teal bg-ivory"
                        : "size-2.5 border-ivory bg-teal")
                  }
                />
                <span
                  className={
                    "absolute hidden rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap sm:block " +
                    (on
                      ? "border-teal bg-ink text-ivory "
                      : "border-line bg-ink text-mute ") +
                    LABEL_CLASS[city.id]
                  }
                >
                  {city.short}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-mute">
          Example buildings. Alaska and Hawaii are inset. Tap one to preview a transfer.
        </p>
      </div>

      <div className="order-1 grid grid-cols-3 gap-2 lg:order-2" role="group" aria-label="Participating buildings">
          {CITIES.map((city) => {
            const on = active.id === city.id;
            return (
              <button
                key={city.id}
                type="button"
                aria-pressed={on}
                onClick={() => choose(city.id)}
                className={
                  on
                    ? "rounded-2xl border border-teal bg-panel px-2 py-3 text-center text-sm font-medium text-ivory"
                    : "rounded-2xl border border-line bg-panel px-2 py-3 text-center text-sm font-medium text-mute hover:border-teal hover:text-ivory"
                }
              >
                {city.short}
                <span className="mt-0.5 block text-xs font-normal text-mute">{city.home ? "Home" : "Transfer"}</span>
              </button>
            );
          })}
        </div>

        <div className="order-3 rounded-3xl border border-line bg-ink p-5">
          <p className="text-xs tracking-widest text-mute uppercase">
            {active.home ? "Staying here" : "Approved transfer"}
          </p>
          {active.home ? (
            <h3 className="mt-1 text-2xl text-ivory">{active.place}</h3>
          ) : (
            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div>
                <p className="text-xs text-mute">From</p>
                <p className="font-display text-xl text-ivory">{HOME.short}</p>
                <p className="text-sm text-mute">{HOME.building}</p>
              </div>
              <ArrowRight aria-hidden className="size-4 text-teal" />
              <div className="text-right">
                <p className="text-xs text-mute">To</p>
                <p className="font-display text-xl text-ivory">{active.short}</p>
                <p className="text-sm text-mute">{active.building}</p>
              </div>
            </div>
          )}

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-3 text-xs text-mute">
              <span>Vesting</span>
              <span className="tabular-nums text-ivory">
                {state.monthsCompleted} of {VEST_MONTHS}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-deep">
              <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <dl className="mt-2">
            <Fact label="Balance that moves" value={money(state.balance)} />
            <Fact label="Clock restarts" value="No" />
            <Fact
              label={vested ? "Cash-out" : "Months until vesting"}
              value={vested ? "Can be requested" : String(remaining)}
            />
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-mute">{cityNote(active.id, state)}</p>
          <p className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-mute">
            Leave the network before vesting and credits are generally forfeited. A transfer does not change rent or the lease.
          </p>
        </div>
    </div>
  );
}

const HAWAII_TRANSFORM = "translate(820 540) scale(1.55) translate(-325 -559)";

function InsetFrames() {
  return (
    <g pointerEvents="none">
      <rect x="58" y="436" width="164" height="172" rx="14" fill="none" stroke="var(--color-line)" strokeWidth="1.2" />
      <text x="72" y="454" fill="var(--color-mute)" fontSize="14" fontFamily="Outfit, sans-serif">
        Alaska
      </text>
      <rect x="728" y="454" width="186" height="156" rx="14" fill="none" stroke="var(--color-line)" strokeWidth="1.2" />
      <text x="742" y="474" fill="var(--color-mute)" fontSize="14" fontFamily="Outfit, sans-serif">
        Hawaii
      </text>
    </g>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 last:border-b-0">
      <dt className="text-sm text-mute">{label}</dt>
      <dd className="text-sm font-medium text-ivory tabular-nums">{value}</dd>
    </div>
  );
}

type Tone = "selected" | "origin" | "hover" | "plain";

function landTone(name: string, highlight: string, hover: CityId | null): Tone {
  if (name === "Puerto Rico") return "plain";
  if (name === highlight) return "selected";
  if (name === "Georgia") return "origin";
  if (hover && STATE_FOR[hover] === name) return "hover";
  return "plain";
}

function landPaint(tone: Tone, clickable: boolean): CSSProperties {
  const fill =
    tone === "selected"
      ? "color-mix(in srgb, var(--color-teal) 62%, var(--color-panel))"
      : tone === "origin"
        ? "color-mix(in srgb, var(--color-teal) 30%, var(--color-panel))"
        : tone === "hover"
          ? "color-mix(in srgb, var(--color-teal) 40%, var(--color-panel))"
          : "color-mix(in srgb, var(--color-panel) 78%, var(--color-line))";
  return {
    fill,
    stroke: tone === "plain" ? "var(--color-line)" : "var(--color-teal)",
    strokeWidth: tone === "selected" ? 1.8 : 1.15,
    cursor: clickable ? "pointer" : undefined,
    transition: "fill 180ms ease",
  };
}
