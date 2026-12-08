import { brand } from "@/lib/brand";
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
  wordDuplicate: string;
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
  getReady: string;
};

export const AIYO_COPY: { en: AiyoCopy } = {
  en: {
    title: "AiyoQuiz",
    subtitle: "Live classroom quizzes for school and adult learning",
    library: "My quizzes",
    create: "New quiz",
    importJson: "Import from JSON",
    importHint:
      'Paste JSON or upload a .json file. One quiz object, an array, or { "quizzes": [...] } all work.',
    uploadJson: "Upload .json",
    loadSample: "Load sample",
    copySample: "Copy sample",
    copied: "Copied",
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
    needAuth: `Sign in with your ${brand.name} account to use AiyoQuiz.`,
    signIn: "Sign in",
    joinTitle: "Join AiyoQuiz",
    joinCode: "Join code",
    joinCta: "Join the game",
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
      "Share this link. Students sign in, open it, and play. The code stays the same.",
    studentJoinHint:
      "Pick an emoji. You join with the name from your student profile.",
    nickname: "Your profile name",
    kindMcq: "Multiple choice",
    kindWord: "Word cloud",
    showBoard: "Leaderboard",
    answerLocked: "Answer locked",
    yourRank: "You are",
    wordPrompt: "Add a word",
    wordDuplicate: "You already added that",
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
    waitingPodium: "Waiting for your teacher…",
    getReady: "Get ready…",
  },
};
