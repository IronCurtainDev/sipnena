import { brand } from "@/lib/brand";
import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { HOME_STRINGS } from "./strings";
import {
  BookOpen,
  ClipboardList,
  Home,
  Radio,
  User,
  Users,
} from "lucide-react";

interface DesktopSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const TOP_LINKS = [
  {
    id: "home",
    to: "/student",
    icon: Home,
    label: "Today",
  },
  {
    id: "courses",
    to: "/student/courses",
    icon: BookOpen,
    label: "Subjects",
  },
  {
    id: "teachers",
    to: "/student/teachers",
    icon: Users,
    label: "Teachers",
  },
  {
    id: "assignments",
    to: "/student/assignments",
    icon: ClipboardList,
    label: "Assignments",
  },
  {
    id: "live-ask",
    to: "/student/live-ask",
    icon: Radio,
    label: "Live & Ask",
  },
  {
    id: "me",
    to: "/student/me",
    icon: User,
    label: "Me",
  },
] as const;

export function DesktopSidebar({ activeTab }: DesktopSidebarProps) {
  const t = HOME_STRINGS;

  return (
    <aside
      aria-label="Primary desktop navigation"
      className="sticky top-0 hidden h-svh w-[260px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[var(--nl-border)] bg-[var(--nl-surface)] p-5 lg:flex"
    >
      <div className="space-y-5">
        <div className="px-2 pt-2">
          <div className="truncate text-lg font-black leading-tight text-[var(--nl-text-main)]">
            {brand.name}
          </div>
          <div className="truncate text-xs font-medium text-[var(--nl-text-muted)]">
            {t.brandSubtitle}
          </div>
        </div>

        <nav className="space-y-1.5" aria-label="Main menu">
          {TOP_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <Link
                key={item.id}
                to={item.to}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 text-left text-sm font-bold leading-normal transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nl-primary)] ${
                  isActive
                    ? "bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]"
                    : "text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 leading-normal">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-4 space-y-1.5 rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-surface-selected)] p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--nl-primary)]">
          <GraduationCap className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{t.examFocusTitle}</span>
        </div>
        <p className="text-xs font-medium leading-relaxed text-[var(--nl-text-secondary)] sm:text-sm">
          {t.examFocusDesc}
        </p>
      </div>
    </aside>
  );
}
