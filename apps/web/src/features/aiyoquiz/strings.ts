import type { AppLanguage } from "@/lib/language";

export type AiyoCopy = {
  title: string;
  subtitle: string;
  library: string;
  create: string;
  importJson: string;
  importHint: string;
  uploadJson: string;
  loadSample: string;
  copySample: string;
  copied: string;
  importReady: string;
  importCta: string;
  edit: string;
  host: string;
  delete: string;
  saveDraft: string;
  saveReady: string;
  quizTitle: string;
  grade: string;
  subject: string;
  questions: string;
  addQuestion: string;
  prompt: string;
  option: string;
  correct: string;
  explanation: string;
  empty: string;
  needAuth: string;
  signIn: string;
  joinTitle: string;
  joinCode: string;
  joinCta: string;
  lobby: string;
  waiting: string;
  players: string;
  start: string;
  next: string;
  reveal: string;
  end: string;
  yourAnswer: string;
  leaderboard: string;
  ended: string;
  rank: string;
  score: string;
  back: string;
  loading: string;
  error: string;
  results: string;
  hostHint: string;
  studentJoinHint: string;
  nickname: string;
  kindMcq: string;
  kindWord: string;
  showBoard: string;
  answerLocked: string;
  yourRank: string;
  wordPrompt: string;
  answered: string;
  points: string;
  teacherHome: string;
  you: string;
  copyLink: string;
  linkCopied: string;
  shareLinkHint: string;
  addMcq: string;
  addWord: string;
  deleteSlide: string;
  markCorrect: string;
  waitingPlayers: string;
  waitingPodium: string;
};

export const AIYO_COPY: Record<AppLanguage, AiyoCopy> = {
  en: {
    title: "AiyoQuiz",
    subtitle: "Live classroom quizzes for Grades 6–11",
    library: "My quizzes",
    create: "New quiz",
    importJson: "Import from JSON",
    importHint:
      'Paste JSON or upload a .json file. One quiz object, an array, or { "quizzes": [...] } all work.',
    uploadJson: "Upload .json",
    loadSample: "Load sample",
    copySample: "Copy sample",
    copied: "Copied!",
    importReady: "Ready to import {count} quiz(zes).",
    importCta: "Import quiz",
    edit: "Edit",
    host: "Host live",
    delete: "Delete",
    saveDraft: "Save draft",
    saveReady: "Save & ready",
    quizTitle: "Quiz title",
    grade: "Grade",
    subject: "Subject",
    questions: "Questions",
    addQuestion: "Add question",
    prompt: "Question",
    option: "Option",
    correct: "Correct answer",
    explanation: "Explanation (optional)",
    empty: "No quizzes yet. Create one for your class.",
    needAuth: "Sign in with your SipNena account to use AiyoQuiz.",
    signIn: "Sign in",
    joinTitle: "Join AiyoQuiz",
    joinCode: "Join code",
    joinCta: "Join the game!",
    lobby: "Lobby",
    waiting: "Get ready to play!\nThe question will start soon.",
    players: "Players",
    start: "Start",
    next: "Next question",
    reveal: "Show results",
    end: "End quiz",
    yourAnswer: "Tap your answer",
    leaderboard: "Leaderboard",
    ended: "Quiz finished",
    rank: "Rank",
    score: "Score",
    back: "Back",
    loading: "Loading…",
    error: "Something went wrong. Try again.",
    results: "Results",
    hostHint:
      "Share this link. Students open it and play. The code stays the same.",
    studentJoinHint: "Pick an emoji. A name is chosen for you.",
    nickname: "Your name is chosen for you",
    kindMcq: "Multiple choice",
    kindWord: "Word cloud",
    showBoard: "Leaderboard",
    answerLocked: "Answer locked",
    yourRank: "You are",
    wordPrompt: "Add a word",
    answered: "Answered",
    points: "Points",
    teacherHome: "Teacher home",
    you: "You",
    copyLink: "Copy link",
    linkCopied: "Link copied",
    shareLinkHint: "Share this link with your students:",
    addMcq: "+ MCQ",
    addWord: "+ Word",
    deleteSlide: "Delete slide",
    markCorrect: "Mark as correct",
    waitingPlayers: "Waiting for players to join...",
    waitingPodium: "Waiting for podium…",
  },
  si: {
    title: "AiyoQuiz",
    subtitle: "6–11 ශ්‍රේණි සඳහා සජීවී පන්ති ප්‍රශ්නාවලි",
    library: "මගේ ප්‍රශ්නාවලි",
    create: "නව ප්‍රශ්නාවලිය",
    importJson: "JSON වලින් ආයාත කරන්න",
    importHint:
      'JSON ඇලවන්න හෝ .json ගොනුවක් උඩුගත කරන්න. එක quiz, array, හෝ { "quizzes": [...] } ක්‍රමයට යුතුය.',
    uploadJson: ".json උඩුගත කරන්න",
    loadSample: "නමුනා බාගන්න",
    copySample: "නමුනා පිටපත් කරන්න",
    copied: "පිටපත් විය!",
    importReady: "ප්‍රශ්නාවලි {count} ක් ආයාත කිරීමට සූදානම්.",
    importCta: "ආයාත කරන්න",
    edit: "සංස්කරණය",
    host: "සජීවීව පවත්වන්න",
    delete: "මකන්න",
    saveDraft: "කෙටුම්පත සුරකින්න",
    saveReady: "සුරකින්න සහ සූදානම්",
    quizTitle: "මාතෘකාව",
    grade: "ශ්‍රේණිය",
    subject: "විෂය",
    questions: "ප්‍රශ්න",
    addQuestion: "ප්‍රශ්නයක් එකතු කරන්න",
    prompt: "ප්‍රශ්නය",
    option: "විකල්පය",
    correct: "නිවැරදි පිළිතුර",
    explanation: "පැහැදිලි කිරීම (අත්‍යවශ්‍ය නැත)",
    empty: "තවම ප්‍රශ්නාවලි නැත. පන්තිය සඳහා එකක් සාදන්න.",
    needAuth: "AiyoQuiz භාවිතා කිරීමට SipNena ගිණුමෙන් පිවිසෙන්න.",
    signIn: "පිවිසෙන්න",
    joinTitle: "AiyoQuiz එකතු වන්න",
    joinCode: "කේතය",
    joinCta: "ක්‍රීඩාවට එකතු වන්න!",
    lobby: "ලොබිය",
    waiting: "සූදානම් වන්න!\nප්‍රශ්නය ඉක්මනින් පටන් ගනී.",
    players: "ශිෂ්‍යයන්",
    start: "ආරම්භ කරන්න",
    next: "ඊළඟ ප්‍රශ්නය",
    reveal: "ප්‍රතිඵල පෙන්වන්න",
    end: "අවසන් කරන්න",
    yourAnswer: "ඔබේ පිළිතුර තෝරන්න",
    leaderboard: "ලකුණු පුවරුව",
    ended: "ප්‍රශ්නාවලිය අවසන්",
    rank: "ස්ථානය",
    score: "ලකුණු",
    back: "ආපසු",
    loading: "පූරණය වෙමින්…",
    error: "දෝෂයක්. නැවත උත්සාහ කරන්න.",
    results: "ප්‍රතිඵල",
    hostHint: "සබැඳිය බෙදා ගන්න. කේතය එලෙසම පවතී. ගිණුමක් අවශ්‍ය නැත.",
    studentJoinHint: "ඉමෝජියක් තෝරන්න. නමක් තෝරා දෙනු ලැබේ.",
    nickname: "ඔබේ නම තෝරා දෙනු ලැබේ",
    kindMcq: "බහුවරණ",
    kindWord: "වචන වලාකුළ",
    showBoard: "ලකුණු පුවරුව",
    answerLocked: "පිළිතුර සුරකින ලදි",
    yourRank: "ඔබ",
    wordPrompt: "වචනයක් එකතු කරන්න",
    answered: "පිළිතුරු දුන්",
    points: "ලකුණු",
    teacherHome: "ගුරු මුල් පිටුව",
    you: "ඔබ",
    copyLink: "සබැඳිය පිටපත් කරන්න",
    linkCopied: "සබැඳිය පිටපත් විය",
    shareLinkHint: "මෙම සබැඳිය ශිෂ්‍යයන් සමඟ බෙදා ගන්න:",
    addMcq: "+ බහුවරණ",
    addWord: "+ වචන",
    deleteSlide: "ස්ලයිඩය මකන්න",
    markCorrect: "නිවැරදි ලෙස සලකුණු කරන්න",
    waitingPlayers: "ශිෂ්‍යයන් එකතු වන තෙක් රැඳී සිටින්න…",
    waitingPodium: "ලකුණු පුවරුව එන තෙක්…",
  },
  ta: {
    title: "AiyoQuiz",
    subtitle: "6–11 வகுப்புகளுக்கான நேரடி வகுப்பறை வினாடி வினா",
    library: "என் வினாடி வினாக்கள்",
    create: "புதிய வினாடி வினா",
    importJson: "JSON இலிருந்து இறக்கு",
    importHint:
      'JSON ஒட்டவும் அல்லது .json கோப்பை பதிவேற்றவும். ஒரே quiz, வரிசை, அல்லது { "quizzes": [...] } ஏற்கப்படும்.',
    uploadJson: ".json பதிவேற்று",
    loadSample: "மாதிரி ஏற்று",
    copySample: "மாதிரி நகலெடு",
    copied: "நகலெடுக்கப்பட்டது!",
    importReady: "{count} வினாடி வினா(க்கள்) இறக்குவதற்கு தயார்.",
    importCta: "இறக்கு",
    edit: "திருத்து",
    host: "நேரடியாக நடத்து",
    delete: "நீக்கு",
    saveDraft: "வரைவைச் சேமி",
    saveReady: "சேமித்து தயார்",
    quizTitle: "தலைப்பு",
    grade: "வகுப்பு",
    subject: "பாடம்",
    questions: "கேள்விகள்",
    addQuestion: "கேள்வி சேர்",
    prompt: "கேள்வி",
    option: "விருப்பம்",
    correct: "சரியான விடை",
    explanation: "விளக்கம் (விரும்பினால்)",
    empty: "இன்னும் வினாடி வினா இல்லை. வகுப்பிற்கு ஒன்றை உருவாக்குங்கள்.",
    needAuth: "AiyoQuiz பயன்படுத்த SipNena கணக்கில் உள்நுழையுங்கள்.",
    signIn: "உள்நுழை",
    joinTitle: "AiyoQuiz இல் சேர்",
    joinCode: "குறியீடு",
    joinCta: "விளையாட்டில் சேர்!",
    lobby: "லாபி",
    waiting: "தயாராகுங்கள்!\nகேள்வி விரைவில் தொடங்கும்.",
    players: "மாணவர்கள்",
    start: "தொடங்கு",
    next: "அடுத்த கேள்வி",
    reveal: "முடிவைக் காட்டு",
    end: "முடி",
    yourAnswer: "உங்கள் விடையைத் தேர்ந்தெடுக்கவும்",
    leaderboard: "மதிப்பெண் பலகை",
    ended: "வினாடி வினா முடிந்தது",
    rank: "இடம்",
    score: "மதிப்பெண்",
    back: "பின்செல்",
    loading: "ஏற்றுகிறது…",
    error: "பிழை. மீண்டும் முயலவும்.",
    results: "முடிவுகள்",
    hostHint: "இணைப்பைப் பகிருங்கள். குறியீடு மாறாது. கணக்கு தேவையில்லை.",
    studentJoinHint: "ஈமோஜியைத் தேர்ந்தெடுக்கவும். பெயர் தானாக அமைக்கப்படும்.",
    nickname: "உங்கள் பெயர் தானாக அமைக்கப்படும்",
    kindMcq: "பல தேர்வு",
    kindWord: "சொல் மேகம்",
    showBoard: "மதிப்பெண் பலகை",
    answerLocked: "விடை பூட்டப்பட்டது",
    yourRank: "நீங்கள்",
    wordPrompt: "ஒரு சொல் சேர்க்கவும்",
    answered: "பதிலளித்தவர்",
    points: "மதிப்பெண்",
    teacherHome: "ஆசிரியர் முகப்பு",
    you: "நீங்கள்",
    copyLink: "இணைப்பை நகலெடு",
    linkCopied: "இணைப்பு நகலெடுக்கப்பட்டது",
    shareLinkHint: "இந்த இணைப்பை மாணவர்களுடன் பகிருங்கள்:",
    addMcq: "+ பல தேர்வு",
    addWord: "+ சொல்",
    deleteSlide: "ஸ்லைடை நீக்கு",
    markCorrect: "சரியானதாக குறி",
    waitingPlayers: "மாணவர்கள் சேரும் வரை காத்திருங்கள்…",
    waitingPodium: "மதிப்பெண் பலகைக்காக காத்திருங்கள்…",
  },
};
