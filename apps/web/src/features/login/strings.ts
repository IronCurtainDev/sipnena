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
  formTitle: "Student Sign in",
  formSubtitle: "Sign in with your Google account to open your lessons.",
  googleBtn: "Continue with Google",
  dividerText: "Google sign-in only",
  emailLabel: "Google email",
  emailPlaceholder: "e.g. student@gmail.com",
  passwordLabel: "Password",
  passwordPlaceholder: "Enter your password",
  forgotPasswordBtn: "Forgot password?",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  safetyBannerText:
    "Student accounts use Google sign-in only. First sign-in sets up your grade, medium, and subjects. You can change subjects anytime from Me.",
  submitBtn: "Continue with Google",
  noAccountPrompt: "Student or parent?",
  createAccountLink: "Choose another role",
  pageBottomFooter:
    "Made for school students, A/L & adult learners • Google Sign-In Only",
  langSwitcherAria: "Change language",
  emailInvalidErr: "Please enter a valid email address.",
  passwordEmptyErr: "Please enter your password.",
  loginSuccessMsg: "Opening Google sign-in...",
  googleStatusMsg: "Opening Google sign-in...",
};

export const TEACHER_LOGIN_STRINGS: LoginStrings = {
  ...LOGIN_STRINGS,
  topBadge: "Teacher Portal • Google Sign in only",
  leftTitle: `Welcome back, Teacher`,
  leftSubline: "Open your teaching studio, courses, and live quizzes",
  ben_resume_title: "Manage courses & lessons",
  ben_resume_desc:
    "Update curriculum units, publish assignments, and track submissions.",
  ben_safe_title: "Host live AiyoQuiz sessions",
  ben_safe_desc:
    "Run real-time classroom quizzes with instant student leaderboards.",
  ben_sync_title: "Admin-registered Google email",
  ben_sync_desc:
    "Teachers are registered in Admin and sign in with Google using the exact same email.",
  trustFooter: "Teacher Studio • NenaLoka",
  formTitle: "Teacher Sign in",
  formSubtitle:
    "Sign in with Google using the exact email address registered in Admin.",
  emailPlaceholder: "e.g. teacher@gmail.com",
  safetyBannerText:
    "Teachers cannot self-register. Use the exact Google email address registered for you by your school administrator.",
  submitBtn: "Continue with Google",
  noAccountPrompt: "Student or parent?",
  createAccountLink: "Choose another role",
  loginSuccessMsg: "Opening Google sign-in...",
};
