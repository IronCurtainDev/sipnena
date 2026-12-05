import { brand } from "@/lib/brand";
export interface CreateAccountStrings {
  brandSubtitle: string;
  topBadge: string;
  backBtn: string;
  stepLabel: string;
  gradePill: string;
  leftTitle: string;
  leftDesc: string;
  leftDescSinhala: string;
  feat_safe_title: string;
  feat_safe_desc: string;
  feat_syllabus_title: string;
  feat_syllabus_desc: string;
  feat_preview_title: string;
  feat_preview_desc: string;
  trustFooter: string;
  formTitle: string;
  formSubtitle: string;
  googleBtn: string;
  dividerText: string;
  firstNameLabel: string;
  firstNameHint: string;
  firstNamePlaceholder: string;
  gradeLabel: string;
  olBadge: string;
  gradeItem: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailErrorMsg: string;
  passwordLabel: string;
  passwordHint: string;
  passwordPlaceholder: string;
  showPasswordAria: string;
  hidePasswordAria: string;
  parentCalloutDesktop: string;
  parentCalloutMobile: string;
  submitBtn: string;
  alreadyHaveDesktop: string;
  logInLink: string;
  alreadyHaveMobile: string;
  pageBottomFooter: string;
  langSwitcherAria: string;
  gradeGroupAria: string;
  firstNameRequiredErr: string;
  passwordShortErr: string;
  signupComingNextMsg: string;
  accountCreatedMsg: string;
  googleStatusMsg: string;
  backStatusMsg: string;
  loginStatusMsg: string;
  emptyTitle: string;
  emptyDesc: string;
  errorTitle: string;
  errorDesc: string;
  retryBtn: string;
}

export const CREATE_ACCOUNT_CONFIG = {
  brandName: brand.name,
  grades: [6, 7, 8, 9, 10, 11] as const,
  defaultGrade: 9,
  features: [
    { id: "safe" as const },
    { id: "syllabus" as const },
    { id: "preview" as const },
  ],
  languages: [
    { code: "si", label: "සිංහල", badge: "සි" },
    { code: "ta", label: "தமிழ்", badge: "த" },
    { code: "en", label: "English", badge: "En" },
  ],
};

export const CREATE_ACCOUNT_STRINGS: CreateAccountStrings = {
  brandSubtitle: "School Learning App",
  topBadge: "Sri Lankan Learning Space • Schools & Beyond",
  backBtn: "Back",
  stepLabel: "Step 2 of 2",
  gradePill: "Grades 6–11 & Beyond • ශ්‍රේණි 6-11 හා ඉන් ඔබ්බට",
  leftTitle: `Join ${brand.name}`,
  leftDesc: "Easy short notes, past papers, and lessons for Grades 6 to 11.",
  leftDescSinhala: "",
  feat_safe_title: "Safe for children",
  feat_safe_desc: "No ads or pop-ups — just lessons.",
  feat_syllabus_title: "Matches school lessons",
  feat_syllabus_desc: "Clear lessons for Sinhala, Tamil, and English medium.",
  feat_preview_title: "Try lessons first",
  feat_preview_desc: "Look at Maths, Science, History, and more for free.",
  trustFooter: "Made for Sri Lankan students and parents",
  formTitle: "Create your account",
  formSubtitle: "Enter a few details to start studying.",
  googleBtn: "Continue with Google",
  dividerText: "or sign up with email",
  firstNameLabel: "First name",
  firstNameHint: "(your first name or call name)",
  firstNamePlaceholder: "e.g. Kasun or Nimali",
  gradeLabel: "Select your Grade",
  olBadge: "Grades 10–11",
  gradeItem: "Grade",
  emailLabel: "Email address",
  emailPlaceholder: "e.g. parent.name@gmail.com",
  emailErrorMsg:
    "Please enter a valid email to keep your notes and lessons safe.",
  passwordLabel: "Password",
  passwordHint: "At least 8 characters",
  passwordPlaceholder: "Create a password (min 8 characters)",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  parentCalloutDesktop:
    "Student doesn't have an email? Parents can enter their email address. You can update it anytime in Settings.",
  parentCalloutMobile: "No email? Parents can enter their email address.",
  submitBtn: "Continue",
  alreadyHaveDesktop: "Already have an account?",
  logInLink: "Log in here",
  alreadyHaveMobile: "I already have an account",
  pageBottomFooter:
    "Made for school students, A/L & adult learners • Simple & Safe Learning",
  langSwitcherAria: "Change language",
  gradeGroupAria: "Select your school grade",
  firstNameRequiredErr: "Please type your first name to continue.",
  passwordShortErr: "Please use at least 8 characters for your password.",
  signupComingNextMsg:
    "Account signup connects next. For now, open Log in if you already have an account, or use the Sign up page.",
  accountCreatedMsg: "Account created. You can enroll in courses now.",
  googleStatusMsg: "Google sign-in will connect in a later update.",
  backStatusMsg: "Going back to language selection.",
  loginStatusMsg: "Opening student sign-in...",
  emptyTitle: "Sign-up is temporarily unavailable",
  emptyDesc: "Please check back soon while we update the system.",
  errorTitle: "Couldn't load sign-up page",
  errorDesc: "Please check your internet connection and try again.",
  retryBtn: "Try again",
};
