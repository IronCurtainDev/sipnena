import { brand } from "@/lib/brand";
import { supportWhatsApp } from "@/lib/contact";

export const HELP_COPY: {
  pageTitle: string;
  deskBadge: string;
  heroHeading: string;
  heroSub: string;
  whatsappToast: string;
  whatsappBtn: string;
  faqHeading: string;
  termsLink: string;
  privacyLink: string;
  backHelpBtn: string;
  tabTerms: string;
  tabPrivacy: string;
  platformBadge: string;
  lastUpdatedPrefix: string;
  chatWhatsappBtn: string;
  contactHelpBtn: string;
  faqs: Array<{ q: string; a: string }>;
} = {
  pageTitle: "Help, Support & FAQ",
  deskBadge: `${brand.name} Student & Parent Desk (8 AM – 9 PM)`,
  heroHeading: "Need quick help with Courses, Mediums, or Tuition Classes?",
  heroSub: "Message our Sri Lankan support desk on WhatsApp anytime.",
  whatsappToast: `Opening WhatsApp Support (${supportWhatsApp.displayIntl})...`,
  whatsappBtn: "WhatsApp Support",
  faqHeading: "Frequently Asked Questions",
  termsLink: "Terms of Service →",
  privacyLink: "Privacy Policy →",
  backHelpBtn: "← Help & FAQ",
  tabTerms: "Terms",
  tabPrivacy: "Privacy",
  platformBadge: "Sri Lanka General Education Platform",
  lastUpdatedPrefix: "Last updated:",
  chatWhatsappBtn: "Questions? Chat on WhatsApp",
  contactHelpBtn: "Questions? Open Help & FAQ",
  faqs: [
    {
      q: "Are the tuition courses free for class students?",
      a: "Yes! All courses created by your tuition teacher are 100% free for students attending their classes.",
    },
    {
      q: "How do I switch between Sinhala, Tamil, and English medium?",
      a: "Open /select-medium (or Profile) to update your classroom medium for videos, past papers, and tutes. The app UI stays in English.",
    },
    {
      q: "How do G.C.E. O/L Basket 1, 2, and 3 subjects work?",
      a: "When you choose Grade 10 or 11 in /select-grade, /pick-subjects automatically shows the 6 compulsory Core subjects plus 1 subject choice each from O/L Basket 1, Basket 2, and Basket 3.",
    },
    {
      q: "Can I watch lessons on low mobile data or offline?",
      a: "Yes! Open /downloads to select Low (240p) or Medium (480p) Data Saver video quality and save PDF tutes & School textbooks for offline study.",
    },
  ],
};
