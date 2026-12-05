import { Link } from "@tanstack/react-router";
import { ArrowRight, Briefcase, GraduationCap, Users } from "lucide-react";

interface LandingTracksSectionProps {
  onSelectTrack: (track: "student" | "adult") => void;
}

const TRACKS = [
  {
    id: "student" as const,
    badge: "Grades 6–11 & A/L",
    title: "Student Courses",
    subtitle: "පාසල් සිසුන් සඳහා • மாணவர்களுக்கு",
    description:
      "Structured school syllabus lessons, short visual notes, past papers, and unit quizzes in Sinhala, Tamil, or English.",
    highlights: [
      "Grades 6–11 O/L & A/L streams",
      "Past papers & instant quiz feedback",
      "Guardian progress visibility",
    ],
    cta: "Explore Student Courses",
    icon: GraduationCap,
    accent:
      "border-emerald-200/80 bg-gradient-to-br from-emerald-50/70 to-[var(--sn-surface)]",
    badgeClass: "bg-emerald-100 text-emerald-800",
    iconClass: "bg-emerald-600 text-white",
  },
  {
    id: "adult" as const,
    badge: "Adult & Lifelong Learning",
    title: "Adult & Career Courses",
    subtitle: "වැඩිහිටි අධ්‍යාපනය • வயது வந்தோர் கற்றல்",
    description:
      "Self-paced practical courses for career growth, digital literacy, spoken languages, and everyday skills.",
    highlights: [
      "ICT, coding & workplace digital tools",
      "Spoken & business English",
      "Flexible self-paced certificates",
    ],
    cta: "Explore Adult Courses",
    icon: Briefcase,
    accent:
      "border-sky-200/80 bg-gradient-to-br from-sky-50/70 to-[var(--sn-surface)]",
    badgeClass: "bg-sky-100 text-sky-800",
    iconClass: "bg-sky-600 text-white",
  },
];

export function LandingTracksSection({
  onSelectTrack,
}: LandingTracksSectionProps) {
  return (
    <section className="py-6 sm:py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {TRACKS.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.id}
                className={`group flex flex-col justify-between rounded-3xl border p-6 shadow-xs transition-all hover:shadow-md sm:p-8 ${track.accent}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl shadow-xs ${track.iconClass}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${track.badgeClass}`}
                    >
                      {track.badge}
                    </span>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold text-[var(--sn-text-main)] sm:text-2xl">
                    {track.title}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-[var(--sn-text-secondary)]">
                    {track.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--sn-text-secondary)]">
                    {track.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs font-medium text-[var(--sn-text-main)] sm:text-sm">
                    {track.highlights.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--sn-primary)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectTrack(track.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--sn-primary)] px-5 py-3 text-sm font-bold text-white shadow-xs transition hover:opacity-95 active:scale-[0.99] sm:w-auto"
                  >
                    <span>{track.cta}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <Link
                    to="/student/teachers"
                    search={{ track: track.id } as never}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-4 py-3 text-sm font-bold text-[var(--sn-text-main)] transition hover:bg-[var(--sn-olive)] sm:w-auto"
                  >
                    <Users className="h-4 w-4 text-[var(--sn-primary)]" />
                    <span>Browse Teachers</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
