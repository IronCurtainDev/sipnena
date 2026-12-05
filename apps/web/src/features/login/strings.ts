import { brand } from "@/lib/brand";
export interface LoginStrings {
  brandSubtitle: string;
  topBadge: string;
  backBtn: string;
  leftTitle: string;
  leftSubline: string;
  ben_resume_title: string;
  ben_resume_desc: string;
  ben_safe_title: string;
  ben_safe_desc: string;
  ben_sync_title: string;
  ben_sync_desc: string;
  trustFooter: string;
  formTitle: string;
  formSubtitle: string;
  googleBtn: string;
  dividerText: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  forgotPasswordBtn: string;
  showPasswordAria: string;
  hidePasswordAria: string;
  safetyBannerText: string;
  submitBtn: string;
  noAccountPrompt: string;
  createAccountLink: string;
  pageBottomFooter: string;
  langSwitcherAria: string;
  emailInvalidErr: string;
  passwordEmptyErr: string;
  loginSuccessMsg: string;
  googleStatusMsg: string;
}

export const LOGIN_STRINGS: LoginStrings = {
  brandSubtitle: "School Learning App",
  topBadge: "Sri Lankan Learning Space • Schools & Beyond",
  backBtn: "Back",
  leftTitle: `Welcome back to ${brand.name}`,
  leftSubline: "Let's continue your studies right where you paused",
  ben_resume_title: "Pick up where you left off",
  ben_resume_desc:
    "All your short notes, quiz marks, and saved lessons are safe.",
  ben_safe_title: "100% child-safe learning",
  ben_safe_desc: "Zero advertisements, no pop-ups, safe study space.",
  ben_sync_title: "Use on phone or computer",
  ben_sync_desc: "Learn seamlessly on mobile or computer anytime.",
  trustFooter: "Trusted by parents and teachers across Sri Lanka",
  formTitle: "Student Log in",
  formSubtitle: "Enter your email and password to open your lessons.",
  googleBtn: "Continue with Google",
  dividerText: "or log in with email",
  emailLabel: "Email address",
  emailPlaceholder: "e.g. student@sipnena.test",
  passwordLabel: "Password",
  passwordPlaceholder: "Enter your password",
  forgotPasswordBtn: "Forgot password?",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  safetyBannerText: "Your study notes, progress, and marks are safely saved.",
  submitBtn: "Log in & continue",
  noAccountPrompt: "Don't have an account?",
  createAccountLink: "Create an account",
  pageBottomFooter:
    "Made for school students, A/L & adult learners • Simple & Safe Learning",
  langSwitcherAria: "Change language",
  emailInvalidErr: "Please enter a valid email address.",
  passwordEmptyErr: "Please enter your password.",
  loginSuccessMsg: "Welcome back! Opening your lessons...",
  googleStatusMsg: "Opening Google sign-in...",
};
