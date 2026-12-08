import { Clock3 } from "lucide-react";
import { IctWhatsappIcon } from "./ict-whatsapp-icon";
import type { IctStrings } from "./strings";

interface IctScheduleProps {
  t: IctStrings;
}

export function IctSchedule({ t }: IctScheduleProps) {
  return (
    <section
      id="schedule"
      tabIndex={-1}
      className="ict-section relative px-4 py-6 sm:px-6 sm:py-8"
      data-testid="ict-schedule"
    >
      <div className="mx-auto w-full max-w-6xl space-y-4">
        <div className="overflow-hidden rounded-2xl bg-[var(--ict-orange)] shadow-[0_16px_40px_rgb(255_122_24/0.35)]">
          <div className="flex flex-col gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
            <div className="space-y-1">
              <p className="text-xs font-bold tracking-[0.12em] text-white/90 uppercase sm:text-sm">
                {t.scheduleEyebrow}
              </p>
              <p className="flex items-center gap-2 text-xl font-black text-white sm:text-2xl lg:text-3xl">
                <Clock3
                  className="size-6 shrink-0 sm:size-7"
                  aria-hidden="true"
                />
                {t.scheduleTime}
              </p>
            </div>
            <a
              href={t.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--ict-ink)] px-5 text-sm font-bold text-white transition hover:bg-[var(--ict-bg-deep)]"
            >
              <IctWhatsappIcon className="size-4 text-[var(--ict-whatsapp)]" />
              {t.navJoin}
            </a>
          </div>
        </div>

        <a
          href={t.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-[var(--ict-surface)] px-4 py-3.5 text-sm font-semibold text-[var(--ict-text-muted)] transition hover:border-white/20 hover:bg-[var(--ict-surface-strong)] hover:text-white sm:px-5"
        >
          <IctWhatsappIcon className="size-5 shrink-0 text-[var(--ict-whatsapp)]" />
          {t.sinhalaSchedule}
        </a>
      </div>
    </section>
  );
}
