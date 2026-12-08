import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PARENT_LINKED_CHILDREN } from "@/data/parent-linked-students";
import {
  getCoGuardiansAcrossChildren,
  maskGuardianEmail,
  normalizeLinkRequests,
} from "@/data/parent-guardian-links";
import {
  adminLinkParentToChild,
  adminRejectLinkRequest,
  adminUnlinkParentFromChild,
  cancelParentLinkRequest,
  createParentLinkRequest,
  ParentGuardianMutationError,
} from "@/data/parent-guardian-mutations";
import {
  adminResolveGuardianReport,
  createGuardianIssueReport,
} from "@/data/parent-guardian-reports";
import { matchStudentForRequest } from "@/features/admin-ops/parent-links-match";
import { readPrototypeState } from "@/lib/prototype-state";

const HERE = dirname(fileURLToPath(import.meta.url));

function installBrowserStorageMock() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
  vi.stubGlobal("localStorage", localStorageMock);
  vi.stubGlobal("window", {
    localStorage: localStorageMock,
    dispatchEvent: () => true,
  });
  vi.stubGlobal(
    "CustomEvent",
    class {
      detail: unknown;
      constructor(_type: string, init?: { detail?: unknown }) {
        this.detail = init?.detail;
      }
    },
  );
}

describe("parent link-request privacy & admin verification workflow", () => {
  beforeEach(() => {
    installBrowserStorageMock();
  });

  it("never imports the courses store or reads global students in link-request UI", () => {
    for (const file of ["link-request-form.tsx", "link-request-screen.tsx"]) {
      const src = readFileSync(join(HERE, file), "utf8");
      expect(src).not.toContain("useCoursesStore");
      expect(src).not.toContain("readCoursesStore");
      expect(src).not.toMatch(/\.students\b/);
    }
  });

  it("creates blind link requests with studentId=null and prevents duplicate pending submits for the same parent", () => {
    const req1 = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Kavindu Perera",
      childEmail: "kavindu@nenaloka.test",
      childGrade: 6,
      childMedium: "si",
      contactPhone: "077 558 5464",
      relationship: "mother",
      note: "Grade 6 morning class",
    });
    const req2 = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Nonexistent Child",
      childEmail: "nobody@example.com",
      childGrade: 7,
      childMedium: "en",
      relationship: "guardian",
      note: "Unknown name test",
    });

    expect(req1.studentId).toBeNull();
    expect(req1.status).toBe("pending");
    expect(req1.childMedium).toBe("si");
    expect(req1.contactPhone).toBe("077 558 5464");
    expect(req2.studentId).toBeNull();
    expect(req2.status).toBe("pending");

    expect(() =>
      createParentLinkRequest({
        guardianId: "guard-mother",
        childName: "Kavindu Perera",
        childEmail: "kavindu@nenaloka.test",
        relationship: "mother",
        note: "",
      }),
    ).toThrow(ParentGuardianMutationError);

    cancelParentLinkRequest("guard-mother", req2.id);
    expect(
      readPrototypeState().parentLinkRequests.some((r) => r.id === req2.id),
    ).toBe(false);
  });

  it("matches verified students by exact email or unique name on admin side without guessing", () => {
    const emailReq = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Kavindu P.",
      childEmail: "kavindu@nenaloka.test",
      relationship: "mother",
      note: "",
    });
    expect(matchStudentForRequest(emailReq, PARENT_LINKED_CHILDREN)).toEqual({
      studentId: "stu-kavindu",
      matchKind: "exact-email",
    });

    const nameReq = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Nethmi Perera",
      childGrade: 11,
      childMedium: "si",
      relationship: "mother",
      note: "",
    });
    expect(matchStudentForRequest(nameReq, PARENT_LINKED_CHILDREN)).toEqual({
      studentId: "stu-nethmi",
      matchKind: "exact-name",
    });

    const unknownReq = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Amaya Silva",
      childEmail: "amaya@student.lk",
      relationship: "mother",
      note: "",
    });
    expect(matchStudentForRequest(unknownReq, PARENT_LINKED_CHILDREN)).toEqual({
      studentId: "",
      matchKind: "none",
    });
  });

  it("supports admin rejection with reason and safe unlink", () => {
    const req = createParentLinkRequest({
      guardianId: "guard-mother",
      childName: "Amaya Silva",
      childEmail: "amaya@student.lk",
      relationship: "mother",
      note: "",
    });
    adminRejectLinkRequest(req.id, "Email not found in enrollment list");
    const rejected = readPrototypeState().parentLinkRequests.find(
      (r) => r.id === req.id,
    );
    expect(rejected?.status).toBe("rejected");
    expect(rejected?.rejectionReason).toBe(
      "Email not found in enrollment list",
    );

    adminLinkParentToChild({
      guardianId: "guard-mother",
      studentId: "stu-kavindu",
      relationship: "mother",
    });
    expect(
      readPrototypeState().parentGuardianLinks.some(
        (l) => l.guardianId === "guard-mother" && l.studentId === "stu-kavindu",
      ),
    ).toBe(true);

    adminUnlinkParentFromChild("guard-mother", "stu-kavindu");
    expect(
      readPrototypeState().parentGuardianLinks.some(
        (l) => l.guardianId === "guard-mother" && l.studentId === "stu-kavindu",
      ),
    ).toBe(false);
  });

  it("strips any studentId left on pending requests during storage normalization", () => {
    const normalized = normalizeLinkRequests([
      {
        id: "plink-legacy",
        guardianId: "guard-mother",
        studentId: "stu-kavindu",
        childName: "Kavindu Perera",
        relationship: "mother",
        note: "",
        status: "pending",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "plink-approved",
        guardianId: "guard-mother",
        studentId: "stu-kasun",
        childName: "Kasun Perera",
        relationship: "mother",
        note: "",
        status: "linked",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
    ]);

    expect(normalized[0]?.studentId).toBeNull();
    expect(normalized[1]?.studentId).toBe("stu-kasun");
  });

  it("shows only co-guardians of linked children, masks emails, and resolves reports with unlink", () => {
    const state = readPrototypeState();
    const extraGuardians = [
      ...state.parentGuardians,
      {
        id: "guard-stranger",
        name: "Unrelated Parent",
        email: "stranger@example.com",
        shortName: "Stranger",
        initials: "UP",
      },
    ];
    const extraLinks = [
      ...state.parentGuardianLinks,
      {
        guardianId: "guard-stranger",
        studentId: "stu-other",
        relationship: "father" as const,
      },
    ];

    const co = getCoGuardiansAcrossChildren(
      extraGuardians,
      extraLinks,
      [
        { id: "stu-kasun", name: "Kasun Perera" },
        { id: "stu-nethmi", name: "Nethmi Perera" },
      ],
      "guard-mother",
    );
    expect(co.map((c) => c.guardian.id)).toEqual([
      "guard-father",
      "guard-aunt",
    ]);
    expect(co.some((c) => c.guardian.id === "guard-stranger")).toBe(false);
    expect(maskGuardianEmail("sunil@nenaloka.test")).toBe(
      "su***@nenaloka.test",
    );

    // Cannot report on an unlinked student.
    expect(() =>
      createGuardianIssueReport({
        reporterGuardianId: "guard-mother",
        studentId: "stu-kavindu",
        studentName: "Kavindu Perera",
        targetGuardianId: "guard-father",
        targetGuardianName: "Sunil Perera",
        reason: "unrecognized-person",
        details: "Should fail for unlinked child",
      }),
    ).toThrow(ParentGuardianMutationError);

    const report = createGuardianIssueReport({
      reporterGuardianId: "guard-mother",
      studentId: "stu-kasun",
      studentName: "Kasun Perera",
      targetGuardianId: "guard-aunt",
      targetGuardianName: "Malini Fernando",
      reason: "remove-access",
      details: "Please remove Malini's access to Kasun.",
    });
    expect(report.status).toBe("open");

    adminResolveGuardianReport({
      reportId: report.id,
      status: "resolved",
      resolutionNote: "Removed after verification",
      unlinkTarget: true,
    });
    const after = readPrototypeState();
    expect(
      after.parentGuardianLinks.some(
        (l) => l.guardianId === "guard-aunt" && l.studentId === "stu-kasun",
      ),
    ).toBe(false);
    const updatedReport = after.parentGuardianReports.find(
      (r) => r.id === report.id,
    );
    expect(updatedReport?.status).toBe("resolved");
    expect(updatedReport?.resolutionNote).toBe("Removed after verification");
  });
});
