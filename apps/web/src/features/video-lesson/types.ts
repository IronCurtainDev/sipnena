export interface LessonPlaylistItem {
  id: string;
  number: number;
  titleKey: string;
  duration: string;
  durationMin?: number | null;
  typeKey: string;
  isCompleted?: boolean;
  isInProgress?: boolean;
  isNowPlaying?: boolean;
  isLocked?: boolean;
  watchedSec?: number;
  watchedPercent?: number;
  dueAt?: string | null;
  quizScoreLabel?: string;
  submissionLabel?: string;
  iconType:
    "video" | "quiz" | "lab" | "assignment" | "reading" | "pdf" | "live";
  status?: "draft" | "scheduled" | "published";
}

export interface PlaylistSection {
  id: string;
  titleKey: string;
  statusBadgeKey: string;
  statusColor: "green" | "blue" | "gray";
  totalDuration?: string;
  lessons: LessonPlaylistItem[];
  status?: "draft" | "scheduled" | "published";
}

export interface RayTracingRule {
  num: number;
  titleKey: string;
  descriptionKey: string;
}
