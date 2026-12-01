import type { AppLanguage } from "@/lib/language";

export interface AdminStudentsCopy {
  pageTitle: string;
  heading: string;
  sub: string;
  statTotal: string;
  statOnTrack: string;
  statAtRisk: string;
  statActive: string;
  searchPlaceholder: string;
  allGrades: string;
  allMediums: string;
  allBtn: string;
  onTrackBtn: string;
  atRiskBtn: string;
  emptyTitle: string;
  emptyDesc: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  clearFiltersBtn: string;
  clearSearch: string;
  colStudent: string;
  colGradeMedium: string;
  colClasses: string;
  colProgress: string;
  colLastActive: string;
  colStatus: string;
  statusOnTrack: string;
  statusAtRisk: string;
  neverActive: string;
  viewBtn: string;
  riskHint: string;
  onTrackHint: string;
  classesSuffix: string;
  hubTitle: string;
  hubDesc: string;
  hubCta: string;
  studentCountLabel: string;
}

export const ADMIN_STUDENTS_COPY: Record<AppLanguage, AdminStudentsCopy> = {
  en: {
    pageTitle: "Students",
    heading: "Student roster",
    sub: "See every student, their class, learning progress, and who needs help.",
    statTotal: "Total students",
    statOnTrack: "On track",
    statAtRisk: "Need help",
    statActive: "Active this week",
    searchPlaceholder: "Search by student name or email…",
    allGrades: "All grades",
    allMediums: "All mediums",
    allBtn: "All",
    onTrackBtn: "On track",
    atRiskBtn: "Need help",
    emptyTitle: "No students yet",
    emptyDesc:
      "Students appear here after they create an account or are added to a class.",
    noMatchesTitle: "No students match your filters",
    noMatchesDesc: "Try another name, grade, medium, or status.",
    clearFiltersBtn: "Clear filters",
    clearSearch: "Clear search",
    colStudent: "Student",
    colGradeMedium: "Grade / Medium",
    colClasses: "Classes",
    colProgress: "Progress",
    colLastActive: "Last active",
    colStatus: "Status",
    statusOnTrack: "On track",
    statusAtRisk: "Needs help",
    neverActive: "No activity",
    viewBtn: "View",
    riskHint: "Inactive for 7+ days or average quiz score below 50%.",
    onTrackHint: "Recently active with a healthy quiz average.",
    classesSuffix: "classes",
    hubTitle: "Student roster",
    hubDesc: "Review students, their classes, progress, and who needs help.",
    hubCta: "Open Students",
    studentCountLabel: "students",
  },
  si: {
    pageTitle: "සිසුන්",
    heading: "සිසු ලේඛනය",
    sub: "සෑම සිසුවෙකු, ඔවුන්ගේ පන්තිය, ඉගෙනුම් ප්‍රගතිය සහ උදව් අවශ්‍ය අය බලන්න.",
    statTotal: "මුළු සිසුන්",
    statOnTrack: "නිවැරදි මාර්ගයේ",
    statAtRisk: "උදව් අවශ්‍ය",
    statActive: "මෙම සතියේ සක්‍රිය",
    searchPlaceholder: "සිසු නම හෝ විද්‍යුත් තැපෑල අනුව සොයන්න…",
    allGrades: "සියලු ශ්‍රේණි",
    allMediums: "සියලු මාධ්‍ය",
    allBtn: "සියල්ල",
    onTrackBtn: "නිවැරදි මාර්ගයේ",
    atRiskBtn: "උදව් අවශ්‍ය",
    emptyTitle: "තවම සිසුන් නැත",
    emptyDesc: "ගිණුමක් සාදන විට හෝ පන්තියකට එකතු කරන විට සිසුන් මෙහි දිස්වේ.",
    noMatchesTitle: "පෙරහන්වලට ගැළපෙන සිසුන් නැත",
    noMatchesDesc:
      "වෙනත් නමක්, ශ්‍රේණියක්, මාධ්‍යයක් හෝ තත්ත්වයක් උත්සාහ කරන්න.",
    clearFiltersBtn: "පෙරහන් ඉවත් කරන්න",
    clearSearch: "සෙවීම ඉවත් කරන්න",
    colStudent: "සිසුවා",
    colGradeMedium: "ශ්‍රේණිය / මාධ්‍යය",
    colClasses: "පන්ති",
    colProgress: "ප්‍රගතිය",
    colLastActive: "අවසන් ක්‍රියාකාරකම",
    colStatus: "තත්ත්වය",
    statusOnTrack: "නිවැරදි මාර්ගයේ",
    statusAtRisk: "උදව් අවශ්‍ය",
    neverActive: "ක්‍රියාකාරකම් නැත",
    viewBtn: "බලන්න",
    riskHint:
      "දින 7කට වැඩි කාලයක් අක්‍රිය හෝ සාමාන්‍ය ප්‍රශ්නාවලිය ලකුණු 50%ට අඩු.",
    onTrackHint: "මෑතකදී සක්‍රිය වූ අතර ප්‍රශ්නාවලිය ලකුණු හොඳ මට්ටමේ.",
    classesSuffix: "පන්ති",
    hubTitle: "සිසු ලේඛනය",
    hubDesc: "සිසුන්, පන්ති, ප්‍රගතිය සහ උදව් අවශ්‍ය අය සමාලෝචනය කරන්න.",
    hubCta: "සිසුන් විවෘත කරන්න",
    studentCountLabel: "සිසුන්",
  },
  ta: {
    pageTitle: "மாணவர்கள்",
    heading: "மாணவர் பட்டியல்",
    sub: "ஒவ்வொரு மாணவரையும், அவர்களின் வகுப்பு, கற்றல் முன்னேற்றம் மற்றும் உதவி தேவைப்படுபவர்களைப் பாருங்கள்.",
    statTotal: "மொத்த மாணவர்கள்",
    statOnTrack: "சரியான பாதையில்",
    statAtRisk: "உதவி தேவை",
    statActive: "இந்த வாரம் செயலில்",
    searchPlaceholder: "மாணவர் பெயர் அல்லது மின்னஞ்சல் மூலம் தேடுங்கள்…",
    allGrades: "அனைத்து தரங்கள்",
    allMediums: "அனைத்து மொழிகள்",
    allBtn: "அனைத்தும்",
    onTrackBtn: "சரியான பாதையில்",
    atRiskBtn: "உதவி தேவை",
    emptyTitle: "இன்னும் மாணவர்கள் இல்லை",
    emptyDesc:
      "கணக்கு உருவாக்கிய பிறகு அல்லது வகுப்பில் சேர்க்கப்பட்ட பிறகு மாணவர்கள் இங்கே தோன்றுவார்கள்.",
    noMatchesTitle: "வடிகட்டிகளுக்குப் பொருந்தும் மாணவர்கள் இல்லை",
    noMatchesDesc: "வேறு பெயர், தரம், மொழி அல்லது நிலையை முயற்சிக்கவும்.",
    clearFiltersBtn: "வடிகட்டிகளை அழி",
    clearSearch: "தேடலை அழி",
    colStudent: "மாணவர்",
    colGradeMedium: "தரம் / மொழி",
    colClasses: "வகுப்புகள்",
    colProgress: "முன்னேற்றம்",
    colLastActive: "கடைசி செயல்பாடு",
    colStatus: "நிலை",
    statusOnTrack: "சரியான பாதையில்",
    statusAtRisk: "உதவி தேவை",
    neverActive: "செயல்பாடு இல்லை",
    viewBtn: "பார்",
    riskHint:
      "7+ நாட்கள் செயலற்றது அல்லது சராசரி வினாடி வினா மதிப்பெண் 50%க்குக் குறைவு.",
    onTrackHint: "சமீபத்தில் செயலில், நல்ல வினாடி வினா சராசரி.",
    classesSuffix: "வகுப்புகள்",
    hubTitle: "மாணவர் பட்டியல்",
    hubDesc:
      "மாணவர்கள், வகுப்புகள், முன்னேற்றம் மற்றும் உதவி தேவைப்படுபவர்களைப் பாருங்கள்.",
    hubCta: "மாணவர்களைத் திற",
    studentCountLabel: "மாணவர்கள்",
  },
};
