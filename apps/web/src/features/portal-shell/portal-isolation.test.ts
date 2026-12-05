import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { DemoRole } from "@/lib/prototype-state";
import { MOBILE_TABS_BY_ROLE } from "./mobile-tabs";
import { PORTAL_NAV_GROUPS } from "./nav-config";
import { isLinkAllowedInPortal } from "./portal-isolation";

const HERE = dirname(fileURLToPath(import.meta.url));
const FEATURES_DIR = join(HERE, "..");

const FEATURE_ROLE_OWNERS: Record<DemoRole, string[]> = {
  teacher: ["teacher"],
  parent: ["parent"],
  admin: ["admin", "admin-ops"],
  student: [
    "home",
    "courses",
    "course-detail",
    "course-completion",
    "doubts",
    "downloads",
    "live-schedule",
    "notes",
    "notifications",
    "past-papers",
    "profile",
    "progress",
    "quiz",
    "saved",
    "search",
    "student-hubs",
    "student-teachers",
    "term-tests",
    "video-lesson",
  ],
};

/**
 * Course detail & video lesson have a preview-only branch used exclusively by
 * TeacherCoursePreviewScreen (`props?.teacherPreview`) that returns to the
 * teacher course builder. Students never enter that branch.
 */
const ALLOWED_PREVIEW_BACK_LINKS = new Set([
  "course-detail/screen.tsx::/teacher/courses/$courseId",
  "video-lesson/screen.tsx::/teacher/courses/$courseId",
  "video-lesson/screen.tsx::/teacher/courses",
  "video-lesson/use-lesson-screen-actions.ts::/teacher/courses/$courseId",
]);

function walkSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...walkSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(name) && !name.includes(".test.")) {
      out.push(full);
    }
  }
  return out;
}

function extractInternalTargets(source: string): string[] {
  const results: string[] = [];
  const pattern = /\bto\s*(?:=|:)\s*["'`](\/[^"'`\s}]+)["'`]/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source)) !== null) {
    if (match[1]) results.push(match[1]);
  }
  return results;
}

describe("strict portal isolation across all user roles", () => {
  it("keeps every desktop/drawer nav link inside its own role portal", () => {
    const roles: DemoRole[] = ["student", "parent", "teacher", "admin"];
    for (const role of roles) {
      const items = PORTAL_NAV_GROUPS[role].flatMap((g) => g.items);
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(
          isLinkAllowedInPortal(role, item.to),
          `${role} sidebar link "${item.label}" points outside its portal to "${item.to}"`,
        ).toBe(true);
      }
    }
  });

  it("keeps every mobile bottom tab inside its own role portal", () => {
    const roles: DemoRole[] = ["student", "parent", "teacher", "admin"];
    for (const role of roles) {
      for (const item of MOBILE_TABS_BY_ROLE[role]) {
        expect(
          isLinkAllowedInPortal(role, item.to),
          `${role} mobile tab "${item.label}" points outside its portal to "${item.to}"`,
        ).toBe(true);
      }
    }
  });

  it("forbids cross-portal links in every role feature directory", () => {
    const violations: string[] = [];
    for (const [role, folders] of Object.entries(FEATURE_ROLE_OWNERS) as [
      DemoRole,
      string[],
    ][]) {
      for (const folder of folders) {
        const dir = join(FEATURES_DIR, folder);
        for (const file of walkSourceFiles(dir)) {
          const rel = relative(FEATURES_DIR, file).replace(/\\/g, "/");
          const content = readFileSync(file, "utf8");
          for (const target of extractInternalTargets(content)) {
            if (ALLOWED_PREVIEW_BACK_LINKS.has(`${rel}::${target}`)) continue;
            if (!isLinkAllowedInPortal(role, target)) {
              violations.push(`[${role}] ${rel} -> ${target}`);
            }
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("keeps every student portal link under /student/*", () => {
    const studentItems = [
      ...PORTAL_NAV_GROUPS.student.flatMap((g) => g.items),
      ...MOBILE_TABS_BY_ROLE.student,
    ];
    for (const item of studentItems) {
      expect(
        item.to === "/student" || item.to.startsWith("/student/"),
        `Student nav "${item.label}" must use /student/* prefix, got "${item.to}"`,
      ).toBe(true);
    }
    expect(isLinkAllowedInPortal("student", "/home")).toBe(false);
    expect(isLinkAllowedInPortal("student", "/courses")).toBe(false);
    expect(isLinkAllowedInPortal("student", "/student")).toBe(true);
    expect(isLinkAllowedInPortal("student", "/student/courses")).toBe(true);
  });

  it("does not render PrototypeRoleSwitcher inside any portal shell or top bar", () => {
    const files = [
      join(FEATURES_DIR, "portal-shell/portal-shell.tsx"),
      join(FEATURES_DIR, "course-detail/course-detail-top-bar.tsx"),
      join(FEATURES_DIR, "home/nav-bars.tsx"),
    ];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      expect(src).not.toContain("PrototypeRoleSwitcher");
    }
  });
});
