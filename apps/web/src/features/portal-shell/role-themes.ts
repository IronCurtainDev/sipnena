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
    pageBgCls: "bg-[var(--sn-page-bg)]",
    sidebarBgCls: "bg-[var(--sn-surface)]",
    sidebarBorderCls: "border-[var(--sn-border)]",
    brandTitleCls: "text-[var(--sn-text-main)]",
    brandSubCls: "text-[var(--sn-text-muted)]",
    groupTitleCls: "text-[var(--sn-text-muted)]",
    activeNavCls: "bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]",
    inactiveNavCls:
      "text-[var(--sn-text-secondary)] hover:bg-[var(--sn-surface-muted)] hover:text-[var(--sn-text-main)]",
    footerCardCls: "border-[var(--sn-border)] bg-[var(--sn-olive)]/70",
    footerTextCls: "text-[var(--sn-primary)]",
    footerBadgeCls: "bg-[var(--sn-primary)] text-white",
    topStripCls: "bg-emerald-50/80 border-emerald-200/70",
    badgePillCls: "bg-[var(--sn-primary)] text-white",
    avatarBtnCls: "bg-[var(--sn-primary)] text-white",
    switcherBarCls: "border-[var(--sn-border)] bg-[var(--sn-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--sn-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--sn-text-secondary)] hover:text-[var(--sn-text-main)]",
    tabletTextCls: "text-[var(--sn-primary)]",
  },
  parent: {
    portalBadge: "Parent / Guardian Portal",
    personaName: "Parent / Guardian",
    personaShort: "Parent",
    personaRoleLine: "Guardian Account",
    footerTitle: "Guardian Desk",
    footerBadge: "Linked kids",
    pageBgCls: "bg-[var(--sn-page-bg)]",
    sidebarBgCls: "bg-[var(--sn-surface)]",
    sidebarBorderCls: "border-[var(--sn-border)]",
    brandTitleCls: "text-[var(--sn-text-main)]",
    brandSubCls: "text-[var(--sn-text-muted)]",
    groupTitleCls: "text-[var(--sn-text-muted)]",
    activeNavCls: "bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]",
    inactiveNavCls:
      "text-[var(--sn-text-secondary)] hover:bg-[var(--sn-surface-muted)] hover:text-[var(--sn-text-main)]",
    footerCardCls: "border-[var(--sn-border)] bg-[var(--sn-olive)]/70",
    footerTextCls: "text-[var(--sn-primary)]",
    footerBadgeCls: "bg-[var(--sn-primary)] text-white",
    topStripCls: "bg-[var(--sn-olive)]/60 border-[var(--sn-border)]",
    badgePillCls: "bg-[var(--sn-primary)] text-white",
    avatarBtnCls: "bg-[var(--sn-primary)] text-white",
    switcherBarCls: "border-[var(--sn-border)] bg-[var(--sn-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--sn-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--sn-text-secondary)] hover:text-[var(--sn-text-main)]",
    tabletTextCls: "text-[var(--sn-primary)]",
  },
  teacher: {
    portalBadge: "Teacher / Tutor Studio",
    personaName: "Teacher",
    personaShort: "Teacher",
    personaRoleLine: "Teacher Account",
    footerTitle: "Tutor Panel",
    footerBadge: "Verified",
    pageBgCls: "bg-[var(--sn-page-bg)]",
    sidebarBgCls: "bg-[var(--sn-surface)]",
    sidebarBorderCls: "border-[var(--sn-border)]",
    brandTitleCls: "text-[var(--sn-text-main)]",
    brandSubCls: "text-[var(--sn-text-muted)]",
    groupTitleCls: "text-[var(--sn-text-muted)]",
    activeNavCls: "bg-[var(--sn-surface-selected)] text-[var(--sn-primary)]",
    inactiveNavCls:
      "text-[var(--sn-text-secondary)] hover:bg-[var(--sn-surface-muted)] hover:text-[var(--sn-text-main)]",
    footerCardCls: "border-[var(--sn-border)] bg-[var(--sn-olive)]/70",
    footerTextCls: "text-[var(--sn-primary)]",
    footerBadgeCls: "bg-[var(--sn-primary)] text-white",
    topStripCls: "bg-[var(--sn-cream)] border-[var(--sn-border)]",
    badgePillCls: "bg-[var(--sn-primary)] text-white",
    avatarBtnCls: "bg-[var(--sn-primary)] text-[var(--sn-cream)]",
    switcherBarCls: "border-[var(--sn-border)] bg-[var(--sn-surface-muted)]",
    activeRoleBtnCls: "bg-[var(--sn-primary)] text-white shadow-xs",
    inactiveRoleBtnCls:
      "text-[var(--sn-text-secondary)] hover:text-[var(--sn-text-main)]",
    tabletTextCls: "text-[var(--sn-primary)]",
  },
  admin: {
    portalBadge: "Admin Operations Desk",
    personaName: "Admin",
    personaShort: "Ops Desk",
    personaRoleLine: "Operations Desk",
    footerTitle: "Verification SLA",
    footerBadge: "15 mins",
    pageBgCls: "bg-slate-100/80",
    sidebarBgCls: "bg-[#111827] text-white",
    sidebarBorderCls: "border-slate-800",
    brandTitleCls: "text-white",
    brandSubCls: "text-amber-300/90",
    groupTitleCls: "text-slate-400",
    activeNavCls: "bg-amber-500 text-slate-950 font-extrabold shadow-xs",
    inactiveNavCls: "text-slate-300 hover:bg-slate-800 hover:text-white",
    footerCardCls: "border-slate-800 bg-slate-800/70",
    footerTextCls: "text-amber-200",
    footerBadgeCls: "bg-amber-400 text-slate-950",
    topStripCls: "bg-amber-50/70 border-amber-200",
    badgePillCls: "bg-[#111827] text-amber-300",
    avatarBtnCls: "bg-[#111827] text-amber-300",
    switcherBarCls: "border-slate-300 bg-white",
    activeRoleBtnCls: "bg-[#111827] text-amber-300 shadow-xs",
    inactiveRoleBtnCls: "text-slate-600 hover:text-slate-900",
    tabletTextCls: "text-amber-300",
  },
};

export function getBrandTitle(): string {
  return brand.name;
}
