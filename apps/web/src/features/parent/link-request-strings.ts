import type { GuardianRelationship } from "@/data/parent-guardian-links";

export interface ParentLinkRequestCopy {
  pageTitle: string;
  pageSub: string;
  backLabel: string;
  steps: readonly { num: string; title: string; detail: string }[];
  privacyTitle: string;
  privacyBody: string;
  formTitle: string;
  formSub: string;
  childNameLabel: string;
  childNamePlaceholder: string;
  childEmailLabel: string;
  childEmailPlaceholder: string;
  childEmailHint: string;
  childGradeLabel: string;
  childGradeNone: string;
  childMediumLabel: string;
  childMediumNone: string;
  relationshipLabel: string;
  phoneLabel: string;
  phonePlaceholder: string;
  phoneHint: string;
  noteLabel: string;
  notePlaceholder: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  requestsHeading: string;
  requestsSub: string;
  noRequests: string;
  pendingHint: string;
  cancelBtn: string;
  openChildBtn: string;
  rejectedDefaultReason: string;
  staffReasonPrefix: string;
  statusPending: string;
  statusLinked: string;
  statusRejected: string;
  relationship: Record<GuardianRelationship, string>;
  medium: Record<"si" | "ta" | "en", string>;
}

export const PARENT_LINK_REQUEST_COPY: ParentLinkRequestCopy = {
  pageTitle: "Request a Child Link",
  pageSub:
    "Send your child's details to school staff so they can safely connect your parent account.",
  backLabel: "Back to My children",
  steps: [
    {
      num: "1",
      title: "Enter your child's details",
      detail:
        "Share your child's full name, student login email, grade, and study medium.",
    },
    {
      num: "2",
      title: "School admin verifies",
      detail:
        "Admin checks your request privately against enrolled student records.",
    },
    {
      num: "3",
      title: "Track progress & deadlines",
      detail:
        "Once approved, your child appears under My children with live alerts.",
    },
  ],
  privacyTitle: "Student accounts stay private",
  privacyBody:
    "For child safety and privacy, student accounts are never listed or searchable here. Submitting this form only sends a request to school staff.",
  formTitle: "Child verification details",
  formSub:
    "Include your child's student login email if you know it so staff can verify faster.",
  childNameLabel: "Child's full name",
  childNamePlaceholder: "e.g., Kasun Perera",
  childEmailLabel: "Child's student login email (recommended)",
  childEmailPlaceholder: "e.g., kasun@student.lk",
  childEmailHint:
    "The email address your child uses to sign in to the student portal.",
  childGradeLabel: "Child's grade (optional)",
  childGradeNone: "Not sure",
  childMediumLabel: "Study medium (optional)",
  childMediumNone: "Not sure",
  relationshipLabel: "Your relationship",
  phoneLabel: "Your phone / WhatsApp (optional)",
  phonePlaceholder: "e.g., 077 123 4567",
  phoneHint: "Helpful if staff need to call you to confirm guardianship.",
  noteLabel: "Note for school admin (optional)",
  notePlaceholder:
    "e.g., Tuesday Grade 8 Science batch, or sibling already enrolled",
  submitBtn: "Send request for verification",
  successMsg:
    "Request sent to school admin for verification. You can track its status on the right.",
  genericErr: "Could not send request.",
  requestsHeading: "Your requests",
  requestsSub:
    "Track approval status or withdraw a pending request submitted from your account.",
  noRequests: "No link requests yet. Submit the form to ask school staff.",
  pendingHint: "Waiting for school admin verification",
  cancelBtn: "Cancel request",
  openChildBtn: "Open child overview →",
  rejectedDefaultReason:
    "School staff could not verify this request. Check the details with your child and send a new request.",
  staffReasonPrefix: "Admin note:",
  statusPending: "Pending review",
  statusLinked: "Linked",
  statusRejected: "Rejected",
  relationship: {
    mother: "Mother",
    father: "Father",
    guardian: "Guardian",
  },
  medium: {
    si: "Sinhala medium",
    ta: "Tamil medium",
    en: "English medium",
  },
};
