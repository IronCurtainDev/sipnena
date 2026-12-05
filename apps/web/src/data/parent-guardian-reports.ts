import {
  readPrototypeState,
  updatePrototypeState,
} from "@/lib/prototype-state";
import { getLinkForGuardianChild } from "./parent-guardian-links";
import { ParentGuardianMutationError } from "./parent-guardian-mutations";
import type {
  GuardianIssueReason,
  ParentGuardianReport,
} from "./parent-link-types";

export const GUARDIAN_ISSUE_REASON_LABELS: Record<GuardianIssueReason, string> =
  {
    "unrecognized-person": "I do not recognize this person",
    "remove-access": "Please remove this person's access",
    "wrong-relationship": "Wrong relationship listed",
    "privacy-concern": "Child privacy or safety concern",
    other: "Other access or account issue",
  };

export function createGuardianIssueReport(input: {
  reporterGuardianId: string;
  studentId: string;
  studentName: string;
  targetGuardianId: string | null;
  targetGuardianName?: string;
  reason: GuardianIssueReason;
  details: string;
}): ParentGuardianReport {
  const details = input.details.trim();
  if (details.length < 5) {
    throw new ParentGuardianMutationError(
      "Please enter a short description of the issue (at least 5 characters).",
    );
  }

  const state = readPrototypeState();
  const reporterLink = getLinkForGuardianChild(
    state.parentGuardianLinks,
    input.reporterGuardianId,
    input.studentId,
  );
  if (!reporterLink) {
    throw new ParentGuardianMutationError(
      "You can only report guardian issues for children linked to your account.",
    );
  }

  const duplicate = state.parentGuardianReports.some(
    (r) =>
      r.reporterGuardianId === input.reporterGuardianId &&
      r.studentId === input.studentId &&
      r.targetGuardianId === input.targetGuardianId &&
      r.reason === input.reason &&
      r.status === "open",
  );
  if (duplicate) {
    throw new ParentGuardianMutationError(
      "You already have an open report for this issue. School admin is reviewing it.",
    );
  }

  const report: ParentGuardianReport = {
    id: `grep-${Date.now()}`,
    reporterGuardianId: input.reporterGuardianId,
    studentId: input.studentId,
    studentName: input.studentName.trim() || input.studentId,
    targetGuardianId: input.targetGuardianId,
    targetGuardianName: input.targetGuardianName?.trim() ?? "",
    reason: input.reason,
    details,
    status: "open",
    createdAt: new Date().toISOString(),
  };

  updatePrototypeState((prev) => ({
    ...prev,
    parentGuardianReports: [report, ...prev.parentGuardianReports],
  }));
  return report;
}

export function adminResolveGuardianReport(input: {
  reportId: string;
  status: "resolved" | "dismissed";
  resolutionNote?: string;
  unlinkTarget?: boolean;
}): void {
  const note = input.resolutionNote?.trim() || undefined;
  updatePrototypeState((prev) => {
    const targetReport = prev.parentGuardianReports.find(
      (r) => r.id === input.reportId,
    );
    const nextLinks =
      input.unlinkTarget && targetReport?.targetGuardianId
        ? prev.parentGuardianLinks.filter(
            (l) =>
              !(
                l.guardianId === targetReport.targetGuardianId &&
                l.studentId === targetReport.studentId
              ),
          )
        : prev.parentGuardianLinks;

    const now = new Date().toISOString();
    const nextReports = prev.parentGuardianReports.map((r) =>
      r.id === input.reportId
        ? {
            ...r,
            status: input.status,
            resolutionNote: note,
            resolvedAt: now,
          }
        : r,
    );

    return {
      ...prev,
      parentGuardianLinks: nextLinks,
      parentGuardianReports: nextReports,
    };
  });
}
