import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "@/components/site-header";
import { NetworkMap } from "@/components/network-map";
import { isVested, money, MONTHLY_CREDIT, useProgram, VEST_MONTHS } from "@/lib/program";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { state } = useProgram();
  const pct = Math.min(100, Math.round((state.monthsCompleted / VEST_MONTHS) * 100));

  return (
    <div>
      <SiteHeader />
      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2 lg:px-6 lg:py-20">
          <div>
            <p className="text-sm tracking-widest text-teal uppercase">Household credits</p>
            <h1 className="mt-3 text-5xl text-ivory sm:text-6xl">A credit for the months you stay.</h1>
            <p className="mt-5 max-w-xl text-lg text-mute">
              Pay rent on time, come to the resident meeting, and complete one stewardship task. The household
              earns {money(MONTHLY_CREDIT)} that month. It is a contractual credit — not ownership, and not a
              change to the lease.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/portal"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-teal px-6 font-semibold text-deep"
              >
                Open the resident portal
              </Link>
              <Link
                to="/operator"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-line px-6 font-medium text-ivory"
              >
                Operator view
              </Link>
            </div>
          </div>
          <div className="relative">
            <img
              src="/images/building.jpg?v=day"
              alt="Brick apartment building at dusk"
              className="h-80 w-full rounded-3xl object-cover sm:h-96"
            />
            <div className="absolute right-4 bottom-4 left-4 rounded-2xl border border-line bg-ink/95 p-4 sm:right-auto sm:w-72">
              <p className="text-xs tracking-widest text-mute uppercase">Lee household · example</p>
              <p className="mt-1 font-display text-3xl tabular-nums">{money(state.balance)}</p>
              <p className="mt-1 text-sm text-teal">
                {state.monthsCompleted} of {VEST_MONTHS} months · {isVested(state) ? "Vested" : "Not yet vested"}
              </p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-deep">
                <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </section>

        <section id="program" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-14 lg:px-6">
            <h2 className="text-3xl">How a month is earned</h2>
            <p className="mt-3 max-w-2xl text-mute">
              Three things, all ordinary. Miss one and the month does not credit. Complete all three and{" "}
              {money(MONTHLY_CREDIT)} is added to the household balance.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Step
                image="/images/building.jpg?v=day"
                alt="The building entrance"
                title="Pay rent on time"
                body="On-time rent is read from a file exported by Yardi, AppFolio, or RealPage. The pilot does not connect to those systems."
              />
              <Step
                image="/images/meeting.jpg?v=day"
                alt="Residents in the community room"
                title="Attend the meeting"
                body="One resident meeting each month. The code is given at the end, so the household has to stay."
              />
              <Step
                image="/images/grounds.jpg?v=day"
                alt="A courtyard being looked after"
                title="One stewardship task"
                body="Grounds help, a cleanup, or welcoming a neighbor. The board is shared with the building."
              />
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-ink">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2 lg:px-6">
            <div>
              <h2 className="text-3xl">Vesting is the point</h2>
              <p className="mt-4 text-mute">
                Credits sit with the household until the vesting period set by the housing provider — 3 or 5
                years. This building uses {VEST_MONTHS} months. Leave before that, and unvested credits are
                generally forfeited. After vesting, request cash for moving costs, education, or debt reduction.
              </p>
              <p className="mt-4 text-mute">
                The balance does not change rent. It is not a claim on the building.
              </p>
            </div>
            <div className="rounded-3xl border border-line bg-panel p-6">
              <p className="text-sm text-mute">Example already in progress</p>
              <p className="mt-2 font-display text-4xl tabular-nums">
                {state.monthsCompleted}
                <span className="text-mute"> / {VEST_MONTHS}</span>
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-deep">
                <div className="h-full rounded-full bg-teal" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-4 text-sm text-mute">
                {VEST_MONTHS - state.monthsCompleted > 0
                  ? `${VEST_MONTHS - state.monthsCompleted} months remain before the Lee household can request a cash-out.`
                  : "This household is vested and can request a cash-out from the portal."}
              </p>
            </div>
          </div>
        </section>

        <section id="network" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-4 py-14 lg:px-6">
            <h2 className="text-3xl">The balance can move with you</h2>
            <p className="mt-3 max-w-2xl text-mute">
              Transfer to another building in the network and the balance and the original vesting clock come
              along. You do not start over. After vesting, a cash-out can be requested from any participating
              building.
            </p>
            <div className="mt-8">
              <NetworkMap />
            </div>
          </div>
        </section>

        <section id="questions" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 lg:grid-cols-2 lg:px-6">
            <div>
              <h2 className="text-3xl">Plain answers</h2>
              <div className="mt-6 divide-y divide-line">
                <Faq
                  q="What happens if I move before vesting?"
                  a="Credits are generally forfeited if you leave the network before the vesting period ends. After vesting, you can request a cash-out."
                />
                <Faq
                  q="Do credits affect my rent?"
                  a="No. Credits are contractual only and do not change your rent amount or lease terms."
                />
                <Faq
                  q="What if I move to another building in the network?"
                  a="The balance and the original vesting clock follow the household. Pre-vesting credits are not lost on an approved transfer."
                />
                <Faq
                  q="What can vested credits be used for?"
                  a="Approved uses such as moving costs, education, or debt reduction. The housing provider reviews the request before cash is issued."
                />
              </div>
            </div>
            <aside className="rounded-3xl border border-line bg-panel p-6">
              <h2 className="text-2xl">Not ownership</h2>
              <p className="mt-3 text-mute">
                You do not receive any ownership interest or claim on the property. Credits do not change your
                lease. The portal is an illustrative demo of the Lee household in Atlanta — Building A, starting
                at {money(1240)} and month 22 of {VEST_MONTHS}. Those figures are examples, not an account.
              </p>
              <Link
                to="/portal"
                className="mt-6 inline-flex min-h-11 items-center rounded-full bg-teal px-6 font-semibold text-deep"
              >
                Try this month
              </Link>
            </aside>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Step({ image, alt, title, body }: { image: string; alt: string; title: string; body: string }) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-panel">
      <img src={image} alt={alt} className="h-44 w-full object-cover" />
      <div className="p-5">
        <h3 className="text-xl">{title}</h3>
        <p className="mt-2 text-sm text-mute">{body}</p>
      </div>
    </article>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <details className="group py-4">
      <summary className="cursor-pointer list-none font-medium text-ivory">
        <span className="flex items-center justify-between gap-4">
          {q}
          <span className="text-teal group-open:hidden" aria-hidden>
            +
          </span>
          <span className="hidden text-teal group-open:inline" aria-hidden>
            –
          </span>
        </span>
      </summary>
      <p className="mt-2 text-sm leading-relaxed text-mute">{a}</p>
    </details>
  );
}
