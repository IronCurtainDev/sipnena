import type { AdminGuardianIssueReason } from "@repo/contracts";

export const GUARDIAN_ISSUE_REASON_LABELS: Record<
  AdminGuardianIssueReason,
  string
> = {
  "unrecognized-person": "I do not recognize this person",
  "remove-access": "Please remove this person's access",
  "wrong-relationship": "Wrong relationship listed",
  "privacy-concern": "Child privacy or safety concern",
  other: "Other access or account issue",
};

export interface AdminParentLinksCopy {
  pageTitle: string;
  heading: string;
  pageSub: string;
  backStudents: string;
  statPending: string;
  statActiveLinks: string;
  statParents: string;
  statStudents: string;
  queueHeading: string;
  queueSub: string;
  tabPending: string;
  tabApproved: string;
  tabRejected: string;
  noPending: string;
  noApproved: string;
  noRejected: string;
  matchExactEmail: string;
  matchExactName: string;
  matchManual: string;
  alreadyLinkedBadge: string;
  matchStudentPlaceholder: string;
  approveBtn: string;
  rejectBtn: string;
  rejectReasonPlaceholder: string;
  rejectPresets: readonly string[];
  confirmRejectBtn: string;
  cancelBtn: string;
  existingHeading: string;
  existingSub: string;
  searchPlaceholder: string;
  noExistingLinks: string;
  noMatchingLinks: string;
  unlinkBtn: string;
  confirmUnlinkBtn: string;
  unlinkedToast: string;
  manualHeading: string;
  manualSub: string;
  parentLabel: string;
  studentLabel: string;
  relationshipLabel: string;
  linkBtn: string;
  linkedMsg: string;
  rejectedMsg: string;
  missingSelection: string;
}

export const ADMIN_PARENT_LINKS_COPY: AdminParentLinksCopy = {
  pageTitle: "Parent–Child Links",
  heading: "Parent–child verification & links",
  pageSub:
    "Review incoming parent link requests privately, verify details against enrolled students, and manage active guardian access.",
  backStudents: "Back to students →",
  statPending: "Pending requests",
  statActiveLinks: "Active links",
  statParents: "Linked parents",
  statStudents: "Linked students",
  queueHeading: "Verification requests",
  queueSub:
    "Parents cannot browse student accounts. Match each request to a verified student before approving.",
  tabPending: "Pending",
  tabApproved: "Approved",
  tabRejected: "Rejected",
  noPending: "No pending parent link requests right now.",
  noApproved: "No approved requests yet.",
  noRejected: "No rejected requests.",
  matchExactEmail: "Exact email match",
  matchExactName: "Exact name match",
  matchManual: "Manual check needed",
  alreadyLinkedBadge: "Already linked",
  matchStudentPlaceholder: "Select verified student…",
  approveBtn: "Approve & link",
  rejectBtn: "Reject",
  rejectReasonPlaceholder:
    "Optional reason shown to the parent (e.g., email did not match our records)",
  rejectPresets: [
    "Student email not found — please check with your child",
    "Unable to verify parent relationship — please call the class office",
  ],
  confirmRejectBtn: "Confirm reject",
  cancelBtn: "Cancel",
  existingHeading: "Active parent–child links",
  existingSub:
    "Parents listed below can view their linked child's progress, quizzes, and missed deadline alerts.",
  searchPlaceholder: "Search parent, child, or email…",
  noExistingLinks: "No parent–child links created yet.",
  noMatchingLinks: "No active links match your search.",
  unlinkBtn: "Unlink",
  confirmUnlinkBtn: "Confirm unlink",
  unlinkedToast: "Parent–child link removed.",
  manualHeading: "Link parent & child directly",
  manualSub:
    "Use this when a parent verifies in person or by phone without submitting an online request.",
  parentLabel: "Parent / guardian account",
  studentLabel: "Student account",
  relationshipLabel: "Relationship",
  linkBtn: "Link parent & child",
  linkedMsg: "Parent linked to child.",
  rejectedMsg: "Request rejected.",
  missingSelection: "Select a verified student account before approving.",
};
