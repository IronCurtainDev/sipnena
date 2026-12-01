import type { AppLanguage } from "@/lib/language";

export interface ParentLoginStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  subtitle: string;
  emailLabel: string;
  passwordLabel: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  createPrompt: string;
  createLink: string;
  hint: string;
}

export const PARENT_LOGIN_STRINGS: Record<AppLanguage, ParentLoginStrings> = {
  en: {
    langSwitcherAria: "Language",
    brandSubtitle: "SipNena",
    topBadge: "Parent sign in",
    footer: "School links your children",
    backBtn: "Back",
    title: "Parent / guardian sign in",
    subtitle: "Open your family overview with your email and password.",
    emailLabel: "Email",
    passwordLabel: "Password",
    submitBtn: "Sign in",
    successMsg: "Welcome back. Opening parent home...",
    genericErr: "Could not sign in.",
    createPrompt: "Need an account?",
    createLink: "Create parent account",
    hint: "Demo: priyani@sipnena.test / password123",
  },
  si: {
    langSwitcherAria: "භාෂාව",
    brandSubtitle: "SipNena",
    topBadge: "දෙමාපිය පිවිසුම",
    footer: "පාසල දරුවන් සම්බන්ධ කරයි",
    backBtn: "ආපසු",
    title: "දෙමාපිය / භාරකරු පිවිසෙන්න",
    subtitle: "විද්‍යුත් තැපෑල සහ මුරපදයෙන් පවුල් දසුන විවෘත කරන්න.",
    emailLabel: "විද්‍යුත් තැපෑල",
    passwordLabel: "මුරපදය",
    submitBtn: "පුරන්න",
    successMsg: "සාදරයෙන් පිළිගනිමු. දෙමාපිය මුල් පිටුව විවෘත වේ...",
    genericErr: "පිවිසීමට නොහැකි විය.",
    createPrompt: "ගිණුමක් අවශ්‍යද?",
    createLink: "දෙමාපිය ගිණුමක් සාදන්න",
    hint: "උදා: priyani@sipnena.test / password123",
  },
  ta: {
    langSwitcherAria: "மொழி",
    brandSubtitle: "SipNena",
    topBadge: "பெற்றோர் உள்நுழைவு",
    footer: "பள்ளி பிள்ளைகளை இணைக்கும்",
    backBtn: "பின்செல்",
    title: "பெற்றோர் / பாதுகாவலர் உள்நுழைவு",
    subtitle: "மின்னஞ்சல் மற்றும் கடவுச்சொல்லால் குடும்பக் கண்ணோட்டத்தைத் திறக்கவும்.",
    emailLabel: "மின்னஞ்சல்",
    passwordLabel: "கடவுச்சொல்",
    submitBtn: "உள்நுழை",
    successMsg: "வரவேற்கிறோம். பெற்றோர் முகப்பு திறக்கிறது...",
    genericErr: "உள்நுழைய முடியவில்லை.",
    createPrompt: "கணக்கு தேவையா?",
    createLink: "பெற்றோர் கணக்கை உருவாக்கு",
    hint: "எ.கா. priyani@sipnena.test / password123",
  },
};
