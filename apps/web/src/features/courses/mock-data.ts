import type { CourseAccessRequestStatus } from "@/data/course-types";

export type CourseMedium = "si" | "ta" | "en";
export type PriceFilter = "all" | "free" | "paid";
export type AccessFilter = "all" | "unlocked" | "pending" | "locked";
export type TrackFilter = "all" | "student" | "adult";
export type SortOption = "popular" | "lessons";

export interface CourseItem {
  id: string;
  subject: string;
  audience: "student" | "adult";
  key:
    | "humanBody"
    | "opticsMirrors"
    | "plantNutrition"
    | "matterReactions"
    | "dynamic";
  grade: string;
  medium: CourseMedium;
  isFree: boolean;
  price: string | null;
  videosCount: number;
  lessonsCount: number;
  unitsCount?: number;
  hours: string;
  rating: string;
  reviews: number;
  teacher: string;
  teacherInitials: string;
  avatarClass: string;
  unitKey:
    | "unit_lifeProcesses"
    | "unit_wavesOptics"
    | "unit_plantBiology"
    | "unit_chemistryMatter";
  mediumBadgeKey: "mediumSinhala" | "mediumTamil" | "mediumEnglish";
  popularRank: number;
  title?: string;
  desc?: string;
  unitLabel?: string;
  mediumLabel?: string;
  mediumDesktopLabel?: string;
  isAssigned?: boolean;
  isPublic?: boolean;
  hasAccess?: boolean;
  requestStatus?: CourseAccessRequestStatus | null;
  studentSignedIn?: boolean;
  progressPercent?: number;
  searchBlob?: string;
  coverImageUrl?: string;
}

export const GRADES = ["6", "7", "8", "9", "10", "11"] as const;
