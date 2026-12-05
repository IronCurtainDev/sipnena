import {
  BarChart3,
  Calendar,
  ClipboardList,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  MessageCircleQuestion,
  Library,
  Users,
} from "lucide-react";
import type { DemoRole } from "@/lib/prototype-state";
import type { PortalNavLink } from "./nav-config";
import { STUDENT_MOBILE_TABS } from "./student-nav";

export function mobileTabGridClass(count: number): string {
  if (count <= 2) return "grid-cols-2";
  if (count === 3) return "grid-cols-3";
  if (count === 4) return "grid-cols-4";
  return "grid-cols-5";
}

export const MOBILE_TABS_BY_ROLE: Record<DemoRole, PortalNavLink[]> = {
  student: STUDENT_MOBILE_TABS,
  parent: [
    {
      to: "/parent",
      icon: Users,
      label: "Children",
    },
    {
      to: "/progress",
      icon: BarChart3,
      label: "Progress",
    },
    {
      to: "/schedule",
      icon: Calendar,
      label: "Schedule",
    },
    {
      to: "/help",
      icon: HelpCircle,
      label: "Help",
    },
  ],
  teacher: [
    {
      to: "/teacher",
      icon: GraduationCap,
      label: "Studio",
    },
    {
      to: "/teacher/courses",
      icon: Library,
      label: "Courses",
    },
    {
      to: "/teacher/quizzes",
      icon: ClipboardList,
      label: "Quizzes",
    },
    {
      to: "/teacher/doubts",
      icon: MessageCircleQuestion,
      label: "Doubts",
    },
  ],
  admin: [
    {
      to: "/admin",
      icon: LayoutDashboard,
      label: "Admin",
    },
    {
      to: "/admin/teachers",
      icon: GraduationCap,
      label: "Teachers",
    },
    {
      to: "/admin/students",
      icon: Users,
      label: "Students",
    },
  ],
};
