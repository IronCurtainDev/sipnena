import { brand } from "@/lib/brand";
export const PREPARING_STEPS = [
  "Choosing lessons for your grade...",
  "Getting short notes and practice ready...",
  "Setting up your study page...",
  "Ready! Let's start learning!",
] as const;

export const STUDY_FACTS = [
  "Did you know? Short, daily 15-minute study sessions help your brain remember 80% more than cramming before exams!",
  "Pro Tip: Solving just 3 past-paper questions after every chapter boosts your confidence tremendously.",
  `Fun Fact: ${brand.name} short notes are structured specifically following the official Sri Lankan government syllabus.`,
] as const;
