import { brand } from "@/lib/brand";
export interface SignupStrings {
  brandSubtitle: string;
  topBadge: string;
  backBtn: string;
  leftTitle: string;
  leftSubline: string;
  ben_curriculum_title: string;
  ben_curriculum_desc: string;
  ben_safe_title: string;
  ben_safe_desc: string;
  ben_progress_title: string;
  ben_progress_desc: string;
  trustFooter: string;
  formTitle: string;
  formSubtitle: string;
  googleBtn: string;
  dividerText: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  passwordHint: string;
  showPasswordAria: string;
  hidePasswordAria: string;
  submitBtn: string;
  pendingBtn: string;
  alreadyAccountPrompt: string;
  signInLink: string;
  pageBottomFooter: string;
  langSwitcherAria: string;
  nameRequiredErr: string;
  emailInvalidErr: string;
  passwordShortErr: string;
  signupUnavailableErr: string;
  googleStatusMsg: string;
}

export const SIGNUP_STRINGS: SignupStrings = {
  brandSubtitle: "School Learning App",
  topBadge: "Sri Lankan Learning Space • Schools & Beyond",
  backBtn: "Back",
  leftTitle: `Create your ${brand.name} account`,
  leftSubline: "Join Sri Lanka's learning space for schools & beyond",
  ben_curriculum_title: "Full school syllabus",
  ben_curriculum_desc:
    "Video lessons, short notes, past papers, and unit quizzes for Grades 6–11, A/L, and adult learners.",
  ben_safe_title: "Safe & calm study space",
  ben_safe_desc:
    "No ads, no distractions, built for Sri Lankan students and parents.",
  ben_progress_title: "Track progress everywhere",
  ben_progress_desc:
    "Save bookmarks, quiz marks, and revision notes across your devices.",
  trustFooter: "Trusted by students, parents, and teachers across Sri Lanka",
  formTitle: "Create your account",
  formSubtitle: "Register with your email to save your lessons and progress.",
  googleBtn: "Continue with Google",
  dividerText: "or register with email",
  nameLabel: "Name",
  namePlaceholder: "Kasun Perera",
  emailLabel: "Email",
  emailPlaceholder: "you@example.com",
  passwordLabel: "Password",
  passwordPlaceholder: "At least 8 characters",
  passwordHint: "Use at least 8 characters",
  showPasswordAria: "Show password",
  hidePasswordAria: "Hide password",
  submitBtn: "Create account",
  pendingBtn: "Please wait…",
  alreadyAccountPrompt: "Already have an account?",
  signInLink: "Sign in",
  pageBottomFooter:
    "Made for school students, A/L & adult learners • Simple & Safe Learning",
  langSwitcherAria: "Change language",
  nameRequiredErr: "Please enter your name.",
  emailInvalidErr: "Please enter a valid email address.",
  passwordShortErr: "Password must be at least 8 characters.",
  signupUnavailableErr:
    "Sign-up is temporarily unavailable. Please try again later.",
  googleStatusMsg: "Opening Google sign-in...",
};
