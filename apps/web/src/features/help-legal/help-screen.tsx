import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ChevronDown,
  HelpCircle,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useToastMessage } from "@/features/portal-shell/use-toast";
import { PublicPageShell } from "./public-page-shell";
import { HELP_COPY } from "./strings";

export function HelpAndSupportScreen() {
  const { toast, showToast } = useToastMessage();
  const inStudentPortal = useRouterState({
    select: (s) => s.location.pathname.startsWith("/student"),
  });
  const copy = HELP_COPY;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const content = (
    <>
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-[var(--nl-primary)] p-6 text-[var(--nl-cream)] sm:flex-row sm:items-center">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{copy.deskBadge}</span>
          </span>
          <h2 className="mt-2 text-xl font-extrabold">{copy.heroHeading}</h2>
          <p className="mt-1 text-xs text-[var(--nl-cream)]/85">
            {copy.heroSub}
          </p>
        </div>
        <button
          type="button"
          onClick={() => showToast(copy.whatsappToast)}
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-600"
        >
          <MessageCircle className="h-5 w-5" />
          <span>{copy.whatsappBtn}</span>
        </button>
      </section>

      <section className="space-y-3 rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-[var(--nl-text-main)]">
          <HelpCircle className="h-5 w-5 text-[var(--nl-primary)]" />
          <span>{copy.faqHeading}</span>
        </h3>
        <div className="divide-y divide-slate-100">
          {copy.faqs.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 text-left text-sm font-extrabold text-[var(--nl-text-main)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-[var(--nl-text-secondary)] sm:text-sm">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Link
          to="/terms"
          className="rounded-2xl border border-[var(--nl-border)] bg-white p-4 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
        >
          {copy.termsLink}
        </Link>
        <Link
          to="/privacy"
          className="rounded-2xl border border-[var(--nl-border)] bg-white p-4 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-olive)]"
        >
          {copy.privacyLink}
        </Link>
      </section>
    </>
  );

  if (inStudentPortal) {
    return (
      <NenaLokaPortalShell
        title="Help & Support"
        roleOverride="student"
        toastMessage={toast}
      >
        {content}
      </NenaLokaPortalShell>
    );
  }

  return <PublicPageShell toast={toast}>{content}</PublicPageShell>;
}
