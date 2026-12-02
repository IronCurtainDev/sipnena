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
      label: { en: "Children", si: "දරුවන්", ta: "பிள்ளைகள்" },
    },
    {
      to: "/progress",
      icon: BarChart3,
      label: { en: "Progress", si: "ප්‍රගතිය", ta: "முன்னேற்றம்" },
    },
    {
      to: "/schedule",
      icon: Calendar,
      label: { en: "Schedule", si: "කාලසටහන", ta: "அட்டவணை" },
    },
    {
      to: "/help",
      icon: HelpCircle,
      label: { en: "Help", si: "උදව්", ta: "உதவி" },
    },
  ],
  teacher: [
    {
      to: "/teacher",
      icon: GraduationCap,
      label: { en: "Studio", si: "මැදිරිය", ta: "முகப்பு" },
    },
    {
      to: "/teacher/courses",
      icon: Library,
      label: { en: "Courses", si: "පාඨමාලා", ta: "பாடநெறி" },
    },
    {
      to: "/teacher/quizzes",
      icon: ClipboardList,
      label: { en: "Quizzes", si: "ප්‍රශ්නාවලි", ta: "வினாடிகள்" },
    },
    {
      to: "/teacher/doubts",
      icon: MessageCircleQuestion,
      label: { en: "Doubts", si: "ගැටලු", ta: "கேள்விகள்" },
    },
  ],
  admin: [
    {
      to: "/admin",
      icon: LayoutDashboard,
      label: { en: "Admin", si: "පරිපාලක", ta: "நிர்வாகம்" },
    },
    {
      to: "/admin/teachers",
      icon: GraduationCap,
      label: { en: "Teachers", si: "ගුරු", ta: "ஆசிரியர்" },
    },
    {
      to: "/admin/students",
      icon: Users,
      label: { en: "Students", si: "සිසුන්", ta: "மாணவர்" },
    },
  ],
};
