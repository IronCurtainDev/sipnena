import { brand } from "@/lib/brand";
import type { DemoRole } from "@/lib/prototype-state";

export interface RoleVisualConfig {
  portalBadge: string;
  personaName: string;
  personaShort: string;
  personaRoleLine: string;
  footerTitle: string;
  footerBadge: string;
  pageBgCls: string;
  sidebarBgCls: string;
  sidebarBorderCls: string;
  brandTitleCls: string;
  brandSubCls: string;
  groupTitleCls: string;
  activeNavCls: string;
  inactiveNavCls: string;
  footerCardCls: string;
  footerTextCls: string;
  footerBadgeCls: string;
  topStripCls: string;
  badgePillCls: string;
  avatarBtnCls: string;
  switcherBarCls: string;
  activeRoleBtnCls: string;
  inactiveRoleBtnCls: string;
  tabletTextCls: string;
}

export const ROLE_VISUAL_CONFIG: Record<DemoRole, RoleVisualConfig> = {
  student: {
    portalBadge: "Student Space",
    personaName: "Student",
    personaShort: "Student",
    personaRoleLine: "Student Account",
    footerTitle: `${brand.name} 2026`,
    footerBadge: "Term 2",
    pageBgCls: "bg-[var(--nl-page-bg)]",
    sidebarBgCls: "bg-[var(--nl-surface)]",
    sidebarBorderCls: "border-[var(--nl-border)]",
    brandTitleCls: "text-[var(--nl-text-main)]",
    brandSubCls: "text-[var(--nl-text-muted)]",
    groupTitleCls: "text-[var(--nl-text-muted)]",
    activeNavCls: "bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]",
    inactiveNavCls:
      "text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]",
    footerCardCls: "border-[var(--nl-border)] bg-[var(--nl-olive)]/70",
    footerTextCls: "text-[var(--nl-primary)]",
    footerBadgeCls: "bg-[var(--nl-primary)] text-white",
    topStripCls: "bg-emerald-50/80 border-emerald-200/70",
    badgePillCls: "bg-[var(--nl-primary)] text-white",
    avatarBtnCls: "bg-[var(--nl-primary)] text-white",
    switcherBarCls: "border-[var(--nl-border)] bg-[var(--nl-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--nl-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--nl-text-secondary)] hover:text-[var(--nl-text-main)]",
    tabletTextCls: "text-[var(--nl-primary)]",
  },
  parent: {
    portalBadge: "Parent / Guardian Portal",
    personaName: "Parent / Guardian",
    personaShort: "Parent",
    personaRoleLine: "Guardian Account",
    footerTitle: "Guardian Desk",
    footerBadge: "Linked kids",
    pageBgCls: "bg-[var(--nl-page-bg)]",
    sidebarBgCls: "bg-[var(--nl-surface)]",
    sidebarBorderCls: "border-[var(--nl-border)]",
    brandTitleCls: "text-[var(--nl-text-main)]",
    brandSubCls: "text-[var(--nl-text-muted)]",
    groupTitleCls: "text-[var(--nl-text-muted)]",
    activeNavCls: "bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]",
    inactiveNavCls:
      "text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]",
    footerCardCls: "border-[var(--nl-border)] bg-[var(--nl-olive)]/70",
    footerTextCls: "text-[var(--nl-primary)]",
    footerBadgeCls: "bg-[var(--nl-primary)] text-white",
    topStripCls: "bg-[var(--nl-olive)]/60 border-[var(--nl-border)]",
    badgePillCls: "bg-[var(--nl-primary)] text-white",
    avatarBtnCls: "bg-[var(--nl-primary)] text-white",
    switcherBarCls: "border-[var(--nl-border)] bg-[var(--nl-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--nl-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--nl-text-secondary)] hover:text-[var(--nl-text-main)]",
    tabletTextCls: "text-[var(--nl-primary)]",
  },
  teacher: {
    portalBadge: "Teacher / Tutor Studio",
    personaName: "Teacher",
    personaShort: "Teacher",
    personaRoleLine: "Teacher Account",
    footerTitle: "Tutor Panel",
    footerBadge: "Verified",
    pageBgCls: "bg-[var(--nl-page-bg)]",
    sidebarBgCls: "bg-[var(--nl-surface)]",
    sidebarBorderCls: "border-[var(--nl-border)]",
    brandTitleCls: "text-[var(--nl-text-main)]",
    brandSubCls: "text-[var(--nl-text-muted)]",
    groupTitleCls: "text-[var(--nl-text-muted)]",
    activeNavCls: "bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]",
    inactiveNavCls:
      "text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]",
    footerCardCls: "border-[var(--nl-border)] bg-[var(--nl-olive)]/70",
    footerTextCls: "text-[var(--nl-primary)]",
    footerBadgeCls: "bg-[var(--nl-primary)] text-white",
    topStripCls: "bg-[var(--nl-cream)] border-[var(--nl-border)]",
    badgePillCls: "bg-[var(--nl-primary)] text-white",
    avatarBtnCls: "bg-[var(--nl-primary)] text-[var(--nl-cream)]",
    switcherBarCls: "border-[var(--nl-border)] bg-[var(--nl-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--nl-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--nl-text-secondary)] hover:text-[var(--nl-text-main)]",
    tabletTextCls: "text-[var(--nl-primary)]",
  },
  admin: {
    portalBadge: "Admin Operations Desk",
    personaName: "Admin",
    personaShort: "Ops Desk",
    personaRoleLine: "Operations Desk",
    footerTitle: "Operations Desk",
    footerBadge: "Admin",
    pageBgCls: "bg-[var(--nl-page-bg)]",
    sidebarBgCls: "bg-[var(--nl-surface)]",
    sidebarBorderCls: "border-[var(--nl-border)]",
    brandTitleCls: "text-[var(--nl-text-main)]",
    brandSubCls: "text-[var(--nl-text-muted)]",
    groupTitleCls: "text-[var(--nl-text-muted)]",
    activeNavCls: "bg-[var(--nl-surface-selected)] text-[var(--nl-primary)]",
    inactiveNavCls:
      "text-[var(--nl-text-secondary)] hover:bg-[var(--nl-surface-muted)] hover:text-[var(--nl-text-main)]",
    footerCardCls: "border-[var(--nl-border)] bg-[var(--nl-olive)]/70",
    footerTextCls: "text-[var(--nl-primary)]",
    footerBadgeCls: "bg-[var(--nl-primary)] text-white",
    topStripCls: "bg-[var(--nl-surface-muted)] border-[var(--nl-border)]",
    badgePillCls: "bg-[var(--nl-primary)] text-white",
    avatarBtnCls: "bg-[var(--nl-primary)] text-white",
    switcherBarCls: "border-[var(--nl-border)] bg-[var(--nl-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--nl-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--nl-text-secondary)] hover:text-[var(--nl-text-main)]",
    tabletTextCls: "text-[var(--nl-primary)]",
  },
};

export function getBrandTitle(): string {
  return brand.name;
}
