import { Link } from "@tanstack/react-router";
import { Calendar, MessageCircleQuestion, Radio } from "lucide-react";
import { SipNenaPortalShell } from "@/features/portal-shell/portal-shell";

export function LiveAndAskHubScreen() {
  const title = "Live & Ask";

  const cards = [
    {
      to: "/student/live",
      icon: Radio,
      title: "Live Classes",
      desc: "Join active Zoom/YouTube classes and live Q&A.",
    },
    {
      to: "/student/schedule",
      icon: Calendar,
      title: "Weekly Class Timetable",
      desc: "View this week's Sri Lankan class schedule by subject.",
    },
    {
      to: "/student/doubts",
      icon: MessageCircleQuestion,
      title: "Ask Teacher Doubts",
      desc: "Post homework questions or textbook photos to your tutor.",
    },
  ];

  return (
    <SipNenaPortalShell title={title} roleOverride="student">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="flex min-h-28 items-start gap-4 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] p-5 shadow-xs transition hover:border-[var(--sn-primary)]"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--sn-olive)] text-[var(--sn-primary)]">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <h2 className="text-lg font-extrabold text-[var(--sn-text-main)]">
                  {card.title}
                </h2>
                <p className="text-sm text-[var(--sn-text-secondary)]">
                  {card.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </SipNenaPortalShell>
  );
}
