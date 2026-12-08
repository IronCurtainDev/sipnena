import type { AuthoredLessonView } from "./course-lesson-model";
import { LessonDiscussionTab } from "./lesson-discussion-tab";
import { LessonDownloadsTab } from "./lesson-downloads-tab";
import { LessonNotesTab } from "./lesson-notes-tab";
import { LessonOverviewTab } from "./lesson-overview-tab";
import type { VideoLessonStrings } from "./strings";

interface LessonDetailTabsProps {
  t: VideoLessonStrings;
  activeTab: "overview" | "notes" | "discussion" | "downloads";
  onTabChange: (tab: "overview" | "notes" | "discussion" | "downloads") => void;
  activeLessonId: string;
  courseId?: string;
  lessonTitle: string;
  authored?: AuthoredLessonView;
  filesCount: number;
  savingNote: boolean;
  teacherPreview: boolean;
  emptyOverview?: string;
  emptyNotes?: string;
  emptyFiles?: string;
  onSaveNote?: (note: string) => Promise<void> | void;
  onToast: (msg: string) => void;
}

export function LessonDetailTabs({
  t,
  activeTab,
  onTabChange,
  activeLessonId,
  courseId,
  lessonTitle,
  authored,
  filesCount,
  savingNote,
  teacherPreview,
  emptyOverview,
  emptyNotes,
  emptyFiles,
  onSaveNote,
  onToast,
}: LessonDetailTabsProps) {
  return (
    <>
      <div className="flex gap-1 border-b border-[var(--nl-border)] text-sm font-bold text-[var(--nl-text-secondary)]">
        {(
          [
            ["overview", t.tabOverview],
            ["notes", t.tabNotes],
            ["discussion", t.tabDiscussion],
            [
              "downloads",
              filesCount > 0
                ? `${t.tabDownloads} (${filesCount})`
                : t.tabDownloads,
            ],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`min-h-[46px] border-b-2 px-4 transition ${
              activeTab === tab
                ? "border-[var(--nl-primary)] text-[var(--nl-primary)]"
                : "border-transparent hover:text-[var(--nl-text-main)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "overview" ? (
        <LessonOverviewTab
          t={t}
          authored={authored}
          emptyLabel={emptyOverview}
        />
      ) : null}
      {activeTab === "notes" ? (
        <LessonNotesTab
          lessonKey={activeLessonId}
          savedNote={authored?.studentNotes}
          onSaveNote={onSaveNote}
          savingNote={savingNote}
          onToast={onToast}
          revisionNotes={authored?.revisionNotes}
          emptyLabel={emptyNotes}
        />
      ) : null}
      {activeTab === "discussion" ? (
        <LessonDiscussionTab
          courseId={courseId}
          lessonTitle={lessonTitle}
          teacherPreview={teacherPreview}
          onToast={onToast}
        />
      ) : null}
      {activeTab === "downloads" ? (
        <LessonDownloadsTab
          onToast={onToast}
          items={authored?.files}
          emptyLabel={emptyFiles}
        />
      ) : null}
    </>
  );
}
