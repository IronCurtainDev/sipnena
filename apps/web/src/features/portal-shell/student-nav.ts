import {
  BookOpen,
  ClipboardList,
  Home,
  Radio,
  Presentation,
  User,
  Users,
} from "lucide-react";
import type { PortalNavGroup, PortalNavLink } from "./nav-config";

export const STUDENT_NAV_GROUPS: PortalNavGroup[] = [
  {
    title: "Learn",
    items: [
      {
        to: "/student",
        icon: Home,
        label: "Today",
      },
      {
        to: "/student/courses",
        icon: BookOpen,
        label: "Subjects",
        matchPrefix: "/student/course",
      },
      {
        to: "/student/teachers",
        icon: Users,
        label: "Teachers",
        matchPrefix: "/student/teachers",
      },
      {
        to: "/student/assignments",
        icon: ClipboardList,
        label: "Assignments",
      },
      {
        to: "/student/aiyoquiz/join",
        icon: Presentation,
        label: "AiyoSlide",
        matchPrefix: "/student/aiyoquiz",
        pinnedBottom: true,
      },
      {
        to: "/student/live-ask",
        icon: Radio,
        label: "Live & Ask",
        matchPrefix: "/student/live",
      },
      {
        to: "/student/me",
        icon: User,
        label: "Me",
        matchPrefix: "/student/profile",
      },
    ],
  },
];

export const STUDENT_MOBILE_TABS: PortalNavLink[] = [
  {
    to: "/student",
    icon: Home,
    label: "Today",
  },
  {
    to: "/student/courses",
    icon: BookOpen,
    label: "Subjects",
  },
  {
    to: "/student/assignments",
    icon: ClipboardList,
    label: "Assignments",
  },
  {
    to: "/student/live-ask",
    icon: Radio,
    label: "Live",
  },
];
