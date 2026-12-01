import type { AppLanguage } from "@/lib/language";

export type LegalDocKind = "terms" | "privacy";

export const LEGAL_DOCS_TRANSLATED: Record<
  LegalDocKind,
  Record<
    AppLanguage,
    {
      title: string;
      updated: string;
      sections: Array<{ heading: string; body: string }>;
    }
  >
> = {
  terms: {
    en: {
      title: "Terms of Service",
      updated: "November 2026",
      sections: [
        {
          heading: "1. Student & Parent Accounts",
          body: "SipNena serves Sri Lankan Grade 6–11 students and their guardians. All courses created by tuition teachers are completely free for students attending their classes.",
        },
        {
          heading: "2. Academic Integrity & School Materials",
          body: "Lesson tutes, short notes, and past paper marking schemes are provided for personal exam revision and classroom support. Commercial redistribution is prohibited.",
        },
      ],
    },
    si: {
      title: "සේවා කොන්දේසි",
      updated: "2026 නොවැම්බර්",
      sections: [
        {
          heading: "1. ශිෂ්‍ය සහ දෙමාපිය ගිණුම්",
          body: "සිප්නැණ ශ්‍රී ලංකාවේ 6–11 ශ්‍රේණි සිසුන් සහ දෙමාපියන් සඳහා සේවය කරයි. පන්ති ගුරුවරුන් සාදන සියලුම පාඨමාලා සිසුන්ට නොමිලේ වේ.",
        },
        {
          heading: "2. School අධ්‍යයන ද්‍රව්‍ය භාවිතය",
          body: "පාඩම් ටියුට්, කෙටි සටහන් සහ ලකුණු දීමේ පටිපාටි පෞද්ගලික විභාග පුහුණුව සඳහා පමණි.",
        },
      ],
    },
    ta: {
      title: "சேவை விதிமுறைகள்",
      updated: "நவம்பர் 2026",
      sections: [
        {
          heading: "1. மாணவர் & பெற்றோர் கணக்குகள்",
          body: "சிப்நென இலங்கையின் தரம் 6–11 மாணவர்கள் மற்றும் பெற்றோர்களுக்குச் சேவை செய்கிறது. வகுப்பு ஆசிரியர்கள் உருவாக்கும் அனைத்துப் பாடங்களும் மாணவர்களுக்கு இலவசம்.",
        },
        {
          heading: "2. School கல்வி வளங்களின் பயன்பாடு",
          body: "பாட டியூட்கள், சுருக்கக் குறிப்புகள் மற்றும் புள்ளித்திட்டங்கள் தனிப்பட்ட பரீட்சை மீள்பார்வைக்கு மட்டுமே.",
        },
      ],
    },
  },
  privacy: {
    en: {
      title: "Child-Safe Privacy Policy",
      updated: "November 2026",
      sections: [
        {
          heading: "1. Zero Distracting Ads & Student Safety",
          body: "SipNena displays zero third-party ad networks or behavioral trackers to Grade 6–11 students. Progress is shared only with linked guardians and teachers.",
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
    si: {
      title: "දරුවන්ට ආරක්ෂිත රහස්‍යතා ප්‍රතිපත්තිය",
      updated: "2026 නොවැම්බර්",
      sections: [
        {
          heading: "1. වෙළඳ දැන්වීම් වලින් තොර ආරක්ෂිත ඉගෙනුම",
          body: "සිප්නැණ 6–11 ශ්‍රේණි සිසුන්ට කිසිදු බාහිර දැන්වීමක් නොපෙන්වයි. ප්‍රගතිය දෙමාපියන් හා ගුරුවරුන් සමඟ පමණක් බෙදා ගැනේ.",
        },
        {
          heading: "2. අවම දත්ත රැස් කිරීම",
          body: "ඔබේ ශ්‍රේණිය, මාධ්‍යය (සිංහල, දෙමළ, ඉංග්‍රීසි) සහ විෂය තේරීම් පමණක් අධ්‍යයන සැලසුම සඳහා භාවිත කෙරේ.",
        },
        {
          heading: "3. දෙමාපිය පාලනය",
          body: "දෙමාපිය පාලක පුවරුව මඟින් සතිපතා ප්‍රගතිය පරීක්ෂා කළ හැකි අතර WhatsApp ඔස්සේ සහාය ලබා ගත හැක.",
        },
      ],
    },
    ta: {
      title: "குழந்தை பாதுகாப்புத் தனியுரிமைக் கொள்கை",
      updated: "நவம்பர் 2026",
      sections: [
        {
          heading: "1. விளம்பரமற்ற பாதுகாப்பான கற்றல்",
          body: "தரம் 6–11 மாணவர்களுக்கு மூன்றாம் தரப்பு விளம்பரங்கள் எதுவும் காட்டப்படுவதில்லை. முன்னேற்றம் பெற்றோர் மற்றும் ஆசிரியர்களுடன் மட்டுமே பகிரப்படும்.",
        },
        {
          heading: "2. குறைந்தபட்ச தரவு சேகரிப்பு",
          body: "உங்கள் தரம், கல்வி ஊடகம் (தமிழ், சிங்களம், ஆங்கிலம்) மற்றும் பாடத் தேர்வுகள் மட்டுமே சேமிக்கப்படும்.",
        },
        {
          heading: "3. பெற்றோர் கட்டுப்பாடு",
          body: "பெற்றோர் பலகையில் வாராந்த கற்றல் நேரம் மற்றும் மதிப்பெண்களைப் பார்வையிடலாம்.",
        },
      ],
    },
  },
};
