import { Sparkles, Users } from "lucide-react";
import { AiyoMark } from "./aiyo-mark";

const STEPS = [
  { step: "1", label: "Sign in to your student portal" },
  { step: "2", label: "Pick an emoji avatar" },
  { step: "3", label: "Answer live with your class" },
];

export function AiyoJoinHeroPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[linear-gradient(150deg,#ff2d78_0%,#ff5f96_48%,#ff9f68_118%)] px-8 py-10 text-white md:flex md:flex-col md:justify-between lg:px-10 lg:py-12 xl:px-12 xl:py-14">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full border-[30px] border-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-16 size-64 rounded-full bg-white/10 blur-2xl"
      />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <span className="absolute top-14 right-24 rotate-[10deg] text-3xl opacity-80">
          🦊
        </span>
        <span className="absolute bottom-40 right-8 rotate-[14deg] text-5xl opacity-90">
          🐸
        </span>
      </div>

      <div className="relative">
        <span className="inline-flex rounded-2xl bg-white px-4 py-2 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.6)]">
          <AiyoMark />
        </span>

        <p className="mt-8 flex w-fit items-center gap-1.5 rounded-full bg-black/15 px-3 py-1 text-[11px] font-black tracking-[0.2em] uppercase lg:mt-10">
          <Sparkles className="size-3.5" aria-hidden />
          Live quiz
        </p>
        <h2 className="mt-4 max-w-md text-3xl leading-[1.05] font-black tracking-tight lg:text-4xl xl:text-5xl">
          Join your class quiz in seconds.
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/85 lg:text-base">
          Sign in, enter the 6-character code from your teacher&apos;s screen,
          pick an emoji, and join with your portal name.
        </p>
      </div>

      <div className="relative mt-8 space-y-3 lg:mt-10">
        {STEPS.map((item) => (
          <div key={item.step} className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-sm font-black ring-1 ring-white/30">
              {item.step}
            </span>
            <span className="text-sm font-bold text-white/90">
              {item.label}
            </span>
          </div>
        ))}
      </div>

      <div className="relative mt-8 flex flex-wrap gap-2 text-[11px] font-bold lg:mt-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20">
          <Users className="size-3.5" aria-hidden />
          Uses your portal name
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 ring-1 ring-white/20">
          Works on any phone
        </span>
      </div>
    </aside>
  );
}
