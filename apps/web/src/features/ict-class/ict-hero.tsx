import { MonitorPlay } from "lucide-react";
import { IctWhatsappIcon } from "./ict-whatsapp-icon";
import type { IctStrings } from "./strings";

interface IctHeroProps {
  t: IctStrings;
}

export function IctHero({ t }: IctHeroProps) {
  return (
    <section
      id="course"
      tabIndex={-1}
      className="ict-section relative overflow-hidden px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14"
    >
      <div
        className="ict-grid-bg pointer-events-none absolute inset-0 opacity-70"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 lg:grid-cols-12 lg:gap-8">
        <div className="order-1 space-y-5 lg:col-span-7">
          <div className="ict-hero-rise flex flex-wrap items-start gap-3">
            <span className="inline-flex rounded-full border border-white/20 bg-[var(--ict-chip-bg)] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.08em] text-[var(--ict-cyan-soft)] uppercase">
              {t.earlyBadge}
            </span>
            <div
              className="ict-offer-badge flex size-[5.5rem] shrink-0 flex-col items-center justify-center px-2 text-center shadow-[0_10px_28px_rgb(225_29_46/0.45)] sm:size-24"
              data-testid="ict-offer-badge"
            >
              <span className="text-[9px] font-bold tracking-wide text-white uppercase">
                {t.offerTop}
              </span>
              <span className="mt-0.5 text-[11px] leading-tight font-black text-[var(--ict-yellow)] uppercase sm:text-xs">
                {t.offerMain}
              </span>
            </div>
          </div>

          <div className="ict-hero-rise ict-hero-rise-delay space-y-2">
            <p className="text-sm font-bold tracking-[0.14em] text-[var(--ict-cyan)] uppercase sm:text-base">
              {t.gradeLine}
            </p>
            <h1 className="relative inline-block pb-8 sm:pb-10">
              <span className="block text-6xl leading-none font-black tracking-tight text-white sm:text-7xl lg:text-8xl">
                {t.titleIct}
              </span>
              <span className="ict-script absolute top-[70%] left-1 text-5xl text-[var(--ict-cyan)] sm:left-3 sm:text-6xl lg:text-7xl">
                {t.titleClass}
              </span>
            </h1>
          </div>

          <div className="ict-hero-rise ict-hero-rise-delay-2 space-y-4 pt-2">
            <div>
              <p className="text-lg font-extrabold tracking-wide text-white uppercase sm:text-xl">
                {t.mediumTitle}
              </p>
              <p className="mt-1 text-base text-[var(--ict-cyan-soft)]">
                {t.mediumSinhala}
              </p>
            </div>

            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ict-text-muted)]">
              <MonitorPlay
                className="size-5 shrink-0 text-[var(--ict-cyan)]"
                aria-hidden="true"
              />
              {t.platformLine}
            </p>

            <div className="space-y-2">
              <p className="text-xs font-bold tracking-wide text-[var(--ict-text-muted)] uppercase">
                {t.whatsappHint}
              </p>
              <a
                href={t.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 w-full max-w-md items-center justify-center gap-3 rounded-full bg-[var(--ict-whatsapp)] px-6 text-lg font-extrabold text-[var(--ict-whatsapp-ink)] shadow-[0_12px_32px_rgb(37_211_102/0.35)] transition hover:brightness-110 sm:w-auto"
                data-testid="ict-hero-whatsapp"
              >
                <IctWhatsappIcon className="size-7" />
                {t.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>

        <div className="relative order-2 lg:col-span-5">
          <div
            className="ict-watermark absolute top-4 -right-2 text-[9rem] sm:text-[11rem] lg:text-[13rem]"
            aria-hidden="true"
          >
            {t.watermark}
          </div>
          <div className="ict-hero-photo ict-hero-rise relative z-10 mx-auto max-w-[340px] sm:max-w-[400px] lg:max-w-none">
            <picture>
              <source
                media="(max-width: 640px)"
                srcSet="/ict/instructor-mobile.png"
              />
              <img
                src="/ict/instructor.png"
                alt={t.instructorAlt}
                width={768}
                height={1024}
                className="mx-auto h-auto w-full object-contain drop-shadow-[0_28px_48px_rgb(0_0_0/0.5)]"
                fetchPriority="high"
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}
