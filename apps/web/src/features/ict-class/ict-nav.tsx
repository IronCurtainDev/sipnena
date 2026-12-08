import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { IctLmsLink } from "./ict-lms-link";
import type { IctStrings } from "./strings";

interface IctNavProps {
  t: IctStrings;
  onScrollTo: (id: string) => void;
}

export function IctNav({ t, onScrollTo }: IctNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    onScrollTo(id);
  };

  const sectionLinks = [
    ["course", t.navCourse],
    ["schedule", t.navSchedule],
    ["benefits", t.navBenefits],
    ["mentor", t.navMentor],
  ] as const;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[var(--ict-nav-bg)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a
          href="#top"
          className="inline-flex shrink-0 items-center rounded-lg bg-white px-2 py-1 shadow-sm"
          onClick={(e) => {
            e.preventDefault();
            go("top");
          }}
        >
          <img
            src="/brand/nenaloka-ict-logo.png"
            alt={`${t.brandName} ICT Class`}
            className="h-8 w-auto sm:h-9"
            width={134}
            height={40}
            decoding="async"
          />
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Page">
          {sectionLinks.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ict-text-muted)] transition hover:bg-white/10 hover:text-white"
              onClick={() => go(id)}
            >
              {label}
            </button>
          ))}
          <IctLmsLink
            className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--ict-text-muted)] transition hover:bg-white/10 hover:text-white"
            openLabel={t.navLms}
            soonLabel={t.lmsComingSoonCta}
            testId="ict-lms-access"
          />
          <a
            href={t.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 rounded-full bg-[var(--ict-whatsapp)] px-4 py-2 text-sm font-bold text-[var(--ict-whatsapp-ink)] shadow-[0_8px_20px_rgb(37_211_102/0.35)] transition hover:brightness-110"
            data-testid="ict-nav-whatsapp"
          >
            {t.navJoin}
          </a>
        </nav>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white md:hidden"
          aria-expanded={open}
          aria-controls="ict-mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open ? (
        <div
          id="ict-mobile-nav"
          className="border-t border-white/10 bg-[var(--ict-bg-deep)] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {sectionLinks.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="rounded-xl px-3 py-3 text-left text-base font-semibold text-white"
                onClick={() => go(id)}
              >
                {label}
              </button>
            ))}
            <IctLmsLink
              className="rounded-xl px-3 py-3 text-base font-semibold text-white"
              openLabel={t.navLms}
              soonLabel={t.lmsComingSoonCta}
              onNavigate={() => setOpen(false)}
            />
            <a
              href={t.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 rounded-full bg-[var(--ict-whatsapp)] px-4 py-3 text-center text-base font-bold text-[var(--ict-whatsapp-ink)]"
            >
              {t.navJoin}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
