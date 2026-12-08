import { Link } from "@tanstack/react-router";
import { GraduationCap, MessageCircle } from "lucide-react";
import { brand } from "@/lib/brand";
import { supportWhatsAppHref } from "@/lib/contact";
import { ICT_STRINGS } from "@/features/ict-class/strings";

const COPY = {
  badge: "Coming soon",
  title: "LMS will be launched soon",
  body: `${brand.name} online learning portal is almost ready. Meanwhile, join the Grade 10 ICT Class on WhatsApp — we will share class details politely and promptly.`,
  home: "Back to home",
  whatsapp: "Join on WhatsApp",
} as const;

export function ComingSoonScreen() {
  return (
    <div className="nenaloka-onboarding flex min-h-svh flex-col items-center justify-center bg-[var(--nl-cream)] px-4 py-12 text-[var(--nl-text-main)] antialiased">
      <div className="w-full max-w-lg space-y-6 rounded-3xl border border-[var(--nl-border)] bg-white p-8 shadow-xs">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--nl-primary)] text-[var(--nl-cream)]">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold tracking-wide text-[var(--nl-primary)] uppercase">
              {COPY.badge}
            </p>
            <h1 className="text-2xl font-extrabold text-[var(--nl-text-main)]">
              {COPY.title}
            </h1>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-[var(--nl-text-secondary)]">
          {COPY.body}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to="/"
            className="inline-flex min-h-12 flex-1 items-center justify-center rounded-2xl border border-[var(--nl-border)] bg-white px-4 text-sm font-bold text-[var(--nl-text-main)]"
          >
            {COPY.home}
          </Link>
          <a
            href={ICT_STRINGS.whatsappHref || supportWhatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 text-sm font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {COPY.whatsapp}
          </a>
        </div>
      </div>
    </div>
  );
}
