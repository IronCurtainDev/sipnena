import { Globe2 } from "lucide-react";
import { IctLmsLink } from "./ict-lms-link";
import type { IctStrings } from "./strings";

interface IctMentorProps {
  t: IctStrings;
}

export function IctMentor({ t }: IctMentorProps) {
  return (
    <section
      id="mentor"
      tabIndex={-1}
      className="ict-section relative px-4 pb-12 sm:px-6 sm:pb-16"
    >
      <div className="mx-auto grid w-full max-w-6xl gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-5 rounded-3xl border border-white/10 bg-[var(--ict-surface-strong)] px-6 py-7 sm:flex-row sm:items-center sm:px-8">
          <img
            src="/ict/instructor-avatar.png"
            alt=""
            width={112}
            height={112}
            className="size-24 shrink-0 rounded-full border-2 border-[var(--ict-cyan)]/40 object-cover object-top shadow-[0_12px_28px_rgb(0_0_0/0.35)] sm:size-28"
          />
          <div className="space-y-2">
            <h2 className="text-3xl font-black tracking-tight text-white uppercase sm:text-4xl">
              {t.mentorName}
            </h2>
            <p className="text-lg font-semibold text-[var(--ict-cyan-soft)]">
              {t.mentorDegree}
            </p>
            <p className="text-sm font-bold tracking-wide text-white/90 uppercase">
              {t.mentorRole}
            </p>
            <p className="text-sm font-semibold text-[var(--ict-text-muted)]">
              {t.mentorTagline}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 rounded-3xl bg-white px-6 py-7 text-[var(--ict-ink)] shadow-[0_18px_40px_rgb(0_0_0/0.25)] sm:px-8">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--ict-bg)] text-white">
              <Globe2 className="size-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-[var(--ict-orange-deep)] uppercase">
                {t.lmsTitle}
              </p>
              <p className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                {t.brandDomain}
              </p>
              <p className="mt-2 text-sm font-semibold text-[var(--ict-ink-muted)]">
                {t.lmsDetail}
              </p>
            </div>
          </div>
          <IctLmsLink
            className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[var(--ict-bg)] bg-transparent px-5 text-sm font-bold text-[var(--ict-bg)] transition hover:bg-[var(--ict-bg)] hover:text-white"
            openLabel={t.lmsCta}
            soonLabel={t.lmsComingSoonCta}
            testId="ict-lms-login"
          />
        </div>
      </div>
    </section>
  );
}
