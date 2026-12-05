import { brand } from "@/lib/brand";
export type LegalDocKind = "terms" | "privacy";

export const LEGAL_DOCS_TRANSLATED: Record<
  LegalDocKind,
  {
    title: string;
    updated: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  terms: {
    title: "Terms of Service",
    updated: "November 2026",
    sections: [
      {
        heading: "1. Student & Parent Accounts",
        body: `${brand.name} serves Sri Lankan school students, A/L and adult learners, and guardians. All courses created by tuition teachers are completely free for students attending their classes.`,
      },
      {
        heading: "2. Academic Integrity & School Materials",
        body: "Lesson tutes, short notes, and past paper marking schemes are provided for personal exam revision and classroom support. Commercial redistribution is prohibited.",
      },
    ],
  },
  privacy: {
    title: "Child-Safe Privacy Policy",
    updated: "November 2026",
    sections: [
      {
        heading: "1. Zero Distracting Ads & Student Safety",
        body: `${brand.name} displays zero third-party ad networks or behavioral trackers to learners. Progress is shared only with linked guardians and teachers.`,
      },
      {
        heading: "2. Minimal Data Collection",
        body: "We store your chosen grade, study medium (Sinhala, Tamil, English), subject baskets, and offline preferences to personalize your study plan.",
      },
      {
        heading: "3. Parent Controls",
        body: "Parents may review weekly watch time, quiz scores, and attendance in the Parent Dashboard or request data deletion via WhatsApp support.",
      },
    ],
  },
};
