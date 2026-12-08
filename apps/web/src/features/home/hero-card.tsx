import { authClient } from "@/lib/auth/client";
import { HOME_STRINGS } from "./strings";

export function HeroBanner() {
  const t = HOME_STRINGS;
  const { data: session } = authClient.useSession();
  const name = session?.user?.name?.trim();
  const greetingText = name ? `Welcome back, ${name}` : t.greetingTitle;

  return (
    <section
      aria-label="Student greeting"
      className="rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface)] px-4 py-4 sm:px-5 sm:py-4"
    >
      <div className="min-w-0 space-y-1.5">
        <h1 className="text-2xl font-bold leading-normal text-[var(--nl-text-main)] sm:text-[1.75rem]">
          {greetingText}
        </h1>
        <p className="max-w-2xl text-base leading-normal text-[var(--nl-text-secondary)]">
          <span className="sm:hidden">{t.greetingBilingualSub}</span>
          <span className="hidden sm:inline">{t.heroSubtitle}</span>
        </p>
      </div>
    </section>
  );
}
