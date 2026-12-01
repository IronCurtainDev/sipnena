export interface AdminParentLinksCopy {
  pageTitle: string;
  pageSub: string;
  backStudents: string;
  parentLabel: string;
  studentLabel: string;
  relationshipLabel: string;
  linkBtn: string;
  linkedMsg: string;
  rejectedMsg: string;
  missingSelection: string;
  pendingHeading: string;
  noPending: string;
  approveBtn: string;
  rejectBtn: string;
  existingHeading: string;
}

export const ADMIN_PARENT_LINKS_COPY: Record<"en", AdminParentLinksCopy> = {
  en: {
    pageTitle: "Link parent to child",
    pageSub: "Only school ops can create guardian links. No invite codes.",
    backStudents: "Back to students →",
    parentLabel: "Parent / guardian account",
    studentLabel: "Student account",
    relationshipLabel: "Relationship",
    linkBtn: "Link now",
    linkedMsg: "Parent linked to child.",
    rejectedMsg: "Request rejected.",
    missingSelection: "Choose a parent and a student.",
    pendingHeading: "Pending link requests",
    noPending: "No pending requests.",
    approveBtn: "Approve & link",
    rejectBtn: "Reject",
    existingHeading: "Existing links",
  },
};
