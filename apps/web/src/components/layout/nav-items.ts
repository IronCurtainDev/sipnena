import type { Permission } from "@repo/contracts";
import {
  Building2,
  FolderOpen,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { adminAreaPermissions } from "@/features/access/use-access";

export type NavContext = {
  canAny: (...permissions: Permission[]) => boolean;
  organizationsEnabled: boolean;
};

type AppNavTo = "/account" | "/files" | "/organizations" | "/admin";

export type NavItem = {
  to: AppNavTo;
  label: string;
  icon: LucideIcon;
  group: (typeof navGroups)[number]["id"];
  visible?: (context: NavContext) => boolean;
};

export const navGroups = [
  { id: "workspace", label: "Workspace" },
  { id: "admin", label: "Administration" },
] as const;

// Register a page here to show it in the sidebar and the mobile menu.
export const navItems: NavItem[] = [
  { to: "/account", label: "Account", icon: UserRound, group: "workspace" },
  { to: "/files", label: "Files", icon: FolderOpen, group: "workspace" },
  {
    to: "/organizations",
    label: "Organizations",
    icon: Building2,
    group: "workspace",
    visible: ({ organizationsEnabled }) => organizationsEnabled,
  },
  {
    to: "/admin",
    label: "Admin",
    icon: ShieldCheck,
    group: "admin",
    visible: ({ canAny }) => canAny(...adminAreaPermissions),
  },
];
