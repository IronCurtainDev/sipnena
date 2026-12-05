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
        to: "/home",
        icon: Home,
        label: "Today",
      },
      {
        to: "/courses",
        icon: BookOpen,
        label: "Subjects",
        matchPrefix: "/course",
      },
      {
        to: "/teachers",
        icon: Users,
        label: "Teachers",
        matchPrefix: "/teachers",
      },
      {
        to: "/assignments",
        icon: ClipboardList,
        label: "Assignments",
      },
      {
        to: "/aiyoquiz/join",
        icon: Presentation,
        label: "AiyoSlide",
        matchPrefix: "/aiyoquiz",
        pinnedBottom: true,
      },
      {
        to: "/live-ask",
        icon: Radio,
        label: "Live & Ask",
        matchPrefix: "/live",
      },
      {
        to: "/me",
        icon: User,
        label: "Me",
        matchPrefix: "/profile",
      },
    ],
  },
];

export const STUDENT_MOBILE_TABS: PortalNavLink[] = [
  {
    to: "/home",
    icon: Home,
    label: "Today",
  },
  {
    to: "/courses",
    icon: BookOpen,
    label: "Subjects",
  },
  {
    to: "/assignments",
    icon: ClipboardList,
    label: "Assignments",
  },
  {
    to: "/live-ask",
    icon: Radio,
    label: "Live",
  },
];
