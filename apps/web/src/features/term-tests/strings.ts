export interface TermTestsCopy {
  pageTitle: string;
  heroTitle: string;
  heroSub: string;
  provinceFilter: string;
  schoolFilter: string;
  emptyForTermPrefix: string;
  emptyForTermSuffix: string;
  showAllPrefix: string;
  showAllSuffix: string;
  completedLabel: string;
  markDoneLabel: string;
  durationPrefix: string;
  downloadBtn: string;
  downloadingToastPrefix: string;
  attemptBtn: string;
}

export const TERM_TESTS_COPY: TermTestsCopy = {
  pageTitle: "Term Test Packs & Model Papers",
  heroTitle: "Provincial & Leading School Term Test Packs",
  heroSub:
    "Compare Western, Southern, Central, and national school papers across Terms 1–3.",
  provinceFilter: "Filter by Province",
  schoolFilter: "Filter by Leading School",
  emptyForTermPrefix: "No",
  emptyForTermSuffix: "papers match this province/school combination.",
  showAllPrefix: "Show All",
  showAllSuffix: "Packs",
  completedLabel: "Completed",
  markDoneLabel: "Mark Done",
  durationPrefix: "Duration:",
  downloadBtn: "Download PDF",
  downloadingToastPrefix: "Downloading PDF:",
  attemptBtn: "Attempt Now",
};

export const PROVINCE_LABELS: Record<string, string> = {
  "All Provinces": "All Provinces",
  "Western Province": "Western Province",
  "Southern Province": "Southern Province",
  "Central Province": "Central Province",
  "North Western Province": "North Western Province",
  "Sabaragamuwa Province": "Sabaragamuwa Province",
  "Northern Province": "Northern Province",
};

export const SCHOOL_LABELS: Record<string, string> = {
  "All Schools": "All Schools",
  "Royal College, Colombo": "Royal College, Colombo",
  "Visakha Vidyalaya, Colombo": "Visakha Vidyalaya, Colombo",
  "Richmond College, Galle": "Richmond College, Galle",
  "Dharmaraja College, Kandy": "Dharmaraja College, Kandy",
  "Jaffna Hindu College": "Jaffna Hindu College",
  "Maliyadeva College, Kurunegala": "Maliyadeva College, Kurunegala",
};

export const DIFFICULTY_LABELS: Record<
  "Easy" | "Standard" | "Challenging",
  string
> = {
  Easy: "Easy",
  Standard: "Standard",
  Challenging: "Challenging",
};
