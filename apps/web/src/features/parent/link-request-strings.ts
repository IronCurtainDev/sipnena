import type { GuardianRelationship } from "@/data/parent-guardian-links";

export interface ParentLinkRequestCopy {
  pageTitle: string;
  backLabel: string;
  formTitle: string;
  formSub: string;
  childNameLabel: string;
  studentSelectLabel: string;
  studentSelectNone: string;
  relationshipLabel: string;
  noteLabel: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  requestsHeading: string;
  noRequests: string;
  statusPending: string;
  statusLinked: string;
  statusRejected: string;
  relationship: Record<GuardianRelationship, string>;
}

export const PARENT_LINK_REQUEST_COPY: ParentLinkRequestCopy = {
  pageTitle: "Ask school to link",
  backLabel: "Back to My children",
  formTitle: "Request a child link",
  formSub: "School staff will review and link the child to your account.",
  childNameLabel: "Child's full name",
  studentSelectLabel: "Student account (optional)",
  studentSelectNone: "Not sure — name only",
  relationshipLabel: "Your relationship",
  noteLabel: "Note for school (optional)",
  submitBtn: "Send request",
  successMsg: "Request sent. Watch the status below.",
  genericErr: "Could not send request.",
  requestsHeading: "Your requests",
  noRequests: "No link requests yet.",
  statusPending: "Pending",
  statusLinked: "Linked",
  statusRejected: "Rejected",
  relationship: {
    mother: "Mother",
    father: "Father",
    guardian: "Guardian",
  },
};
