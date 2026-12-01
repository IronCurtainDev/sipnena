import { Link } from "@tanstack/react-router";
import type { AppLanguage } from "@/lib/language";

const SHORTCUTS: {
  to: string;
  label: Record<AppLanguage, string>;
}[] = [
  {
    to: "/exam-prep",
    label: {
      en: "Exam Prep",
      si: "විභාග සූදානම",
      ta: "பரீட்சை ஆயத்தம்",
    },
  },
  {
    to: "/notes",
    label: {
      en: "Tutes & Notes",
      si: "ටියුට් සහ සටහන්",
      ta: "குறிப்புகள்",
    },
  },
  {
    to: "/live",
    label: {
      en: "Live Classes",
      si: "සජීවී පන්ති",
      ta: "நேரலை வகுப்பு",
    },
  },
  {
    to: "/doubts",
    label: {
      en: "Ask Doubts",
      si: "ප්‍රශ්න අහන්න",
      ta: "சந்தேகங்கள்",
    },
  },
  {
    to: "/progress",
    label: {
      en: "Progress",
      si: "ප්‍රගතිය",
      ta: "முன்னேற்றம்",
    },
  },
];

export function HomeShortcuts({ lang }: { lang: AppLanguage }) {
  const aria =
    lang === "si"
      ? "විභාග සහ අධ්‍යයන කෙටිමං"
      : lang === "ta"
        ? "பரீட்சை & படிப்புக் குறுக்குவழிகள்"
        : "Exam & Study Shortcuts";

  return (
    <section
      aria-label={aria}
      className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 xl:grid-cols-5"
    >
      {SHORTCUTS.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="flex min-h-12 items-center justify-center rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 py-2 text-center text-sm font-extrabold text-[var(--sn-primary)] shadow-2xs transition duration-200 hover:bg-[var(--sn-olive)] active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {item.label[lang]}
        </Link>
      ))}
    </section>
  );
}
