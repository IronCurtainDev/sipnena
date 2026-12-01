import type { AppLanguage } from "@/lib/language";

export interface ParentCreateStrings {
  langSwitcherAria: string;
  brandSubtitle: string;
  topBadge: string;
  footer: string;
  backBtn: string;
  title: string;
  subtitle: string;
  nameLabel: string;
  emailLabel: string;
  passwordLabel: string;
  schoolNote: string;
  submitBtn: string;
  successMsg: string;
  genericErr: string;
  backToRoles: string;
  loginPrompt: string;
  loginLink: string;
}

export const PARENT_CREATE_STRINGS: Record<AppLanguage, ParentCreateStrings> = {
  en: {
    langSwitcherAria: "Language",
    brandSubtitle: "SipNena",
    topBadge: "Parent account",
    footer: "School links your children",
    backBtn: "Back",
    title: "Create parent account",
    subtitle: "Follow learning progress after school links your children.",
    nameLabel: "Full name",
    emailLabel: "Email",
    passwordLabel: "Password (min 8)",
    schoolNote:
      "School staff will link your children. You cannot link them yourself.",
    submitBtn: "Create parent account",
    successMsg: "Parent account created.",
    genericErr: "Could not create account.",
    backToRoles: "Choose a different role",
    loginPrompt: "Already have a parent account?",
    loginLink: "Sign in",
  },
  si: {
    langSwitcherAria: "භාෂාව",
    brandSubtitle: "SipNena",
    topBadge: "දෙමාපිය ගිණුම",
    footer: "පාසල දරුවන් සම්බන්ධ කරයි",
    backBtn: "ආපසු",
    title: "දෙමාපිය ගිණුමක් සාදන්න",
    subtitle: "පාසල දරුවන් සම්බන්ධ කළ පසු ප්‍රගතිය බලන්න.",
    nameLabel: "සම්පූර්ණ නම",
    emailLabel: "විද්‍යුත් තැපෑල",
    passwordLabel: "මුරපදය (අවම 8)",
    schoolNote: "පාසල් කාර්ය මණ්ඩලය දරුවන් සම්බන්ධ කරයි. ඔබටම සම්බන්ධ කළ නොහැක.",
    submitBtn: "දෙමාපිය ගිණුම සාදන්න",
    successMsg: "දෙමාපිය ගිණුම සාදන ලදී.",
    genericErr: "ගිණුම සෑදීමට නොහැකි විය.",
    backToRoles: "වෙනත් භූමිකාවක් තෝරන්න",
    loginPrompt: "දැනටමත් දෙමාපිය ගිණුමක් තිබේද?",
    loginLink: "පුරන්න",
  },
  ta: {
    langSwitcherAria: "மொழி",
    brandSubtitle: "SipNena",
    topBadge: "பெற்றோர் கணக்கு",
    footer: "பள்ளி பிள்ளைகளை இணைக்கும்",
    backBtn: "பின்செல்",
    title: "பெற்றோர் கணக்கை உருவாக்கு",
    subtitle: "பள்ளி இணைத்த பின் முன்னேற்றத்தைப் பாருங்கள்.",
    nameLabel: "முழுப் பெயர்",
    emailLabel: "மின்னஞ்சல்",
    passwordLabel: "கடவுச்சொல் (குறைந்தது 8)",
    schoolNote:
      "பள்ளி ஊழியர் பிள்ளைகளை இணைப்பார். நீங்களே இணைக்க முடியாது.",
    submitBtn: "பெற்றோர் கணக்கை உருவாக்கு",
    successMsg: "பெற்றோர் கணக்கு உருவாக்கப்பட்டது.",
    genericErr: "கணக்கை உருவாக்க முடியவில்லை.",
    backToRoles: "வேறு பாத்திரத்தைத் தேர்ந்தெடு",
    loginPrompt: "ஏற்கனவே பெற்றோர் கணக்கு உள்ளதா?",
    loginLink: "உள்நுழை",
  },
};
