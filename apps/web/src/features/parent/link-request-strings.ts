import type { GuardianRelationship } from "@/data/parent-guardian-links";
import type { AppLanguage } from "@/lib/language";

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

export const PARENT_LINK_REQUEST_COPY: Record<
  AppLanguage,
  ParentLinkRequestCopy
> = {
  en: {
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
  },
  si: {
    pageTitle: "පාසලෙන් සම්බන්ධ කරන්න",
    backLabel: "මගේ දරුවන් වෙත",
    formTitle: "දරුවෙකු සම්බන්ධ කිරීමට ඉල්ලන්න",
    formSub: "පාසල් කාර්ය මණ්ඩලය සමාලෝචනය කර සම්බන්ධ කරයි.",
    childNameLabel: "දරුවාගේ සම්පූර්ණ නම",
    studentSelectLabel: "ශිෂ්‍ය ගිණුම (විකල්ප)",
    studentSelectNone: "නම පමණි",
    relationshipLabel: "ඔබේ සම්බන්ධතාව",
    noteLabel: "සටහන (විකල්ප)",
    submitBtn: "ඉල්ලීම යවන්න",
    successMsg: "ඉල්ලීම යවන ලදී.",
    genericErr: "ඉල්ලීම යැවීමට නොහැකි විය.",
    requestsHeading: "ඔබේ ඉල්ලීම්",
    noRequests: "තවම ඉල්ලීම් නැත.",
    statusPending: "පොරොත්තුවෙන්",
    statusLinked: "සම්බන්ධයි",
    statusRejected: "ප්‍රතික්ෂේපිත",
    relationship: {
      mother: "මව",
      father: "පියා",
      guardian: "භාරකරු",
    },
  },
  ta: {
    pageTitle: "பள்ளியிடம் இணைக்கக் கேளுங்கள்",
    backLabel: "என் பிள்ளைகளுக்குத் திரும்பு",
    formTitle: "பிள்ளை இணைப்பைக் கோருங்கள்",
    formSub: "பள்ளி ஊழியர் மதிப்பாய்வு செய்து இணைப்பார்.",
    childNameLabel: "பிள்ளையின் முழுப் பெயர்",
    studentSelectLabel: "மாணவர் கணக்கு (விருப்பம்)",
    studentSelectNone: "பெயர் மட்டும்",
    relationshipLabel: "உங்கள் உறவு",
    noteLabel: "குறிப்பு (விருப்பம்)",
    submitBtn: "கோரிக்கை அனுப்பு",
    successMsg: "கோரிக்கை அனுப்பப்பட்டது.",
    genericErr: "கோரிக்கையை அனுப்ப முடியவில்லை.",
    requestsHeading: "உங்கள் கோரிக்கைகள்",
    noRequests: "இன்னும் கோரிக்கைகள் இல்லை.",
    statusPending: "நிலுவை",
    statusLinked: "இணைக்கப்பட்டது",
    statusRejected: "நிராகரிக்கப்பட்டது",
    relationship: {
      mother: "தாய்",
      father: "தந்தை",
      guardian: "பாதுகாவலர்",
    },
  },
};
