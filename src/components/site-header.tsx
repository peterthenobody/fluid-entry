import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const LINKS = [
  { href: "/#program", label: "Program" },
  { href: "/#network", label: "Network" },
  { href: "/#questions", label: "Questions" },
  { href: "/portal", label: "Resident portal" },
  { href: "/operator", label: "Operator" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link to="/" className="shrink-0" onClick={() => setOpen(false)}>
          <img
            src="/images/fluid-logo.png?v=entry"
            alt="Fluid Entry"
            className="h-11 w-auto sm:h-12"
          />
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {LINKS.map((link) => {
            const active =
              (link.href === "/portal" && path === "/portal") ||
              (link.href === "/operator" && path === "/operator");
            return (
              <a
                key={link.href}
                href={link.href}
                className={active ? "text-sm font-medium text-teal" : "text-sm text-mute hover:text-ivory"}
              >
                {link.label}
              </a>
            );
          })}
        </nav>
        <button
          type="button"
          className="grid size-11 place-items-center rounded-full border border-line text-ivory md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      {open ? (
        <nav className="border-t border-line px-4 py-2 md:hidden" aria-label="Mobile">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="block py-3 text-base text-ivory"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
      <p className="border-t border-line px-4 py-2 text-center text-xs leading-relaxed text-mute">
        Illustrative demo. Names, balances, and buildings are examples — not a live program, an offer, or an account.
      </p>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-mute lg:px-6">
        <p className="font-display text-lg text-ivory">Fluid Entry</p>
        <p className="max-w-2xl">
          Illustrative demo. The households, buildings, balances, and property-system connections on this site
          are examples. Nothing is submitted to a housing provider. Credits described here are contractual
          only: not ownership, not a claim on a property, and not a change to rent or a lease.
        </p>
      </div>
    </footer>
  );
}
