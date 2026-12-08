import { CheckCircle2 } from "lucide-react";
import type { IctStrings } from "./strings";

interface IctBenefitsProps {
  t: IctStrings;
}

export function IctBenefits({ t }: IctBenefitsProps) {
  return (
    <section
      id="benefits"
      tabIndex={-1}
      className="ict-section relative px-4 py-12 sm:px-6 sm:py-16"
      data-testid="ict-benefits"
    >
      <div className="mx-auto w-full max-w-6xl">
        <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {t.benefitsHeading}
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {t.benefits.map((item) => (
            <li
              key={item}
              className="flex min-h-[5.5rem] items-start gap-3 rounded-2xl border border-white/10 bg-[var(--ict-surface)] px-4 py-4 sm:px-5 sm:py-5"
            >
              <CheckCircle2
                className="mt-0.5 size-6 shrink-0 text-[var(--ict-cyan)]"
                aria-hidden="true"
              />
              <span className="text-base leading-snug font-semibold text-white sm:text-lg">
                {item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
