import { supportWhatsAppHref } from "@/lib/contact";
import type { AuthoredLessonView } from "./course-lesson-model";
import type { VideoLessonStrings } from "./strings";

interface LessonOverviewTabProps {
  t: VideoLessonStrings;
  authored?: AuthoredLessonView;
  emptyLabel?: string;
}

export function LessonOverviewTab({
  t,
  authored,
  emptyLabel,
}: LessonOverviewTabProps) {
  if (authored) {
    const hasOverview =
      authored.overviewTitle ||
      authored.overviewBody ||
      authored.formula ||
      authored.educatorNote ||
      authored.rules.some((rule) => rule.title || rule.body);
    if (!hasOverview) {
      return (
        <p className="text-base text-[var(--nl-text-secondary)]">
          {emptyLabel}
        </p>
      );
    }
    return (
      <div className="space-y-6">
        <section className="space-y-2 border-t border-[var(--nl-border)] pt-4">
          {authored.overviewTitle ? (
            <h3 className="text-base font-bold text-[var(--nl-text-main)]">
              {authored.overviewTitle}
            </h3>
          ) : null}
          {authored.overviewBody ? (
            <p className="text-base leading-relaxed text-[var(--nl-text-secondary)]">
              {authored.overviewBody}
            </p>
          ) : null}
          {authored.formula ? (
            <p className="rounded-xl bg-[var(--nl-olive)] px-4 py-3 text-sm font-bold leading-snug text-[var(--nl-text-main)]">
              {authored.formula}
            </p>
          ) : null}
        </section>
        {authored.rules.length > 0 ? (
          <ol className="space-y-3">
            {authored.rules.map((rule, index) => (
              <li
                key={`${rule.title}-${index}`}
                className="border-t border-[var(--nl-border)] pt-3 first:border-t-0 first:pt-0"
              >
                <p className="text-sm font-bold text-[var(--nl-primary)]">
                  {index + 1}. {rule.title.replace(/^\d+\.\s*/, "")}
                </p>
                <p className="mt-1 text-base leading-relaxed text-[var(--nl-text-secondary)]">
                  {rule.body}
                </p>
              </li>
            ))}
          </ol>
        ) : null}
        {authored.educatorNote ? (
          <section className="space-y-2 rounded-2xl bg-[var(--nl-olive)]/50 p-5">
            <p className="text-base leading-relaxed text-[var(--nl-text-secondary)]">
              {authored.educatorNote}
            </p>
          </section>
        ) : null}
      </div>
    );
  }

  const rules = [
    { title: t.rule1Title, desc: t.rule1Desc },
    { title: t.rule2Title, desc: t.rule2Desc },
    { title: t.rule3Title, desc: t.rule3Desc },
    { title: t.rule4Title, desc: t.rule4Desc },
  ];

  return (
    <div className="space-y-6">
      <section
        aria-label="Formula summary"
        className="space-y-2 border-t border-[var(--nl-border)] pt-4"
      >
        <h3 className="text-base font-bold text-[var(--nl-text-main)]">
          {t.ruleCardTitle}
        </h3>
        <p className="text-base leading-relaxed text-[var(--nl-text-secondary)]">
          {t.ruleCardBody}
        </p>
        <p className="rounded-xl bg-[var(--nl-olive)] px-4 py-3 text-sm font-bold leading-snug text-[var(--nl-text-main)]">
          {t.formulaBox}
        </p>
      </section>

      <section aria-labelledby="ray-rules-heading" className="space-y-3">
        <h3
          id="ray-rules-heading"
          className="text-base font-bold text-[var(--nl-text-main)]"
        >
          {t.essentialRulesHeading}
        </h3>
        <ol className="space-y-3">
          {rules.map((rule, index) => (
            <li
              key={rule.title}
              className="border-t border-[var(--nl-border)] pt-3 first:border-t-0 first:pt-0"
            >
              <p className="text-sm font-bold text-[var(--nl-primary)]">
                {index + 1}. {rule.title}
              </p>
              <p className="mt-1 text-base leading-relaxed text-[var(--nl-text-secondary)]">
                {rule.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-label="Teacher note"
        className="space-y-2 rounded-2xl bg-[var(--nl-olive)]/50 p-5"
      >
        <h4 className="text-base font-bold text-[var(--nl-text-main)]">
          {t.educatorHeading}
        </h4>
        <p className="text-base leading-relaxed text-[var(--nl-text-secondary)]">
          {t.educatorQuote}
        </p>
        <a
          href={supportWhatsAppHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[48px] items-center rounded-2xl bg-[var(--nl-primary)] px-4 text-sm font-bold leading-snug text-[var(--nl-cream)] transition hover:bg-[var(--nl-primary-hover)]"
        >
          {t.askTeacherWhatsApp}
        </a>
      </section>
    </div>
  );
}
