import { ArrowLeft } from "lucide-react";
import type { Course, Quiz } from "@/data/courses";
import { BUILDER_EXTRA_COPY } from "./course-builder-strings";
import { CourseCurriculumRail } from "./course-curriculum-rail";
import type { CourseContentCopy } from "./course-content-strings";
import { CourseItemEditor } from "./course-item-editor";
import { CourseQuizPicker } from "./course-quiz-picker";
import type { TeacherCourseCopy } from "./course-strings";
import { QuizCreateForm } from "./quiz-create-form";
import { QuizEditPanel } from "./quiz-edit-panel";
import type { TeacherCopy } from "./strings";
import type { useCourseBuilder } from "./use-course-builder";

type Builder = ReturnType<typeof useCourseBuilder>;

interface CourseBuilderCurriculumLayoutProps {
  builder: Builder;
  course: Course;
  copy: TeacherCourseCopy;
  content: CourseContentCopy;
  shared: TeacherCopy;
  mobileEditorOpen: boolean;
  onMobileEditorOpen: (open: boolean) => void;
  editingQuiz: Quiz | null;
  onEditingQuizId: (id: string | null) => void;
  showToast: (message: string) => void;
}

export function CourseBuilderCurriculumLayout({
  builder,
  course,
  copy,
  content,
  shared,
  mobileEditorOpen,
  onMobileEditorOpen,
  editingQuiz,
  onEditingQuizId,
  showToast,
}: CourseBuilderCurriculumLayoutProps) {
  const extra = BUILDER_EXTRA_COPY;
  const showCreate = Boolean(builder.pickerUnitId) && builder.creatingQuiz;
  const showPicker = Boolean(builder.pickerUnitId) && !builder.creatingQuiz;

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
      <div
        className={`${mobileEditorOpen ? "hidden lg:block" : "block"} lg:col-span-5`}
      >
        <CourseCurriculumRail
          copy={copy}
          content={content}
          units={builder.units}
          lessons={builder.lessons}
          selectedLessonId={builder.activeLessonId}
          onSelectLesson={(id) => {
            onEditingQuizId(null);
            builder.selectLesson(id);
            onMobileEditorOpen(true);
          }}
          onAddUnit={builder.addUnit}
          onRenameUnit={builder.renameUnit}
          onMoveUnit={builder.moveUnit}
          onReorderUnits={builder.reorderUnits}
          onDuplicateUnit={builder.duplicateUnit}
          onUnitStatus={builder.setUnitStatus}
          onDeleteUnit={builder.deleteUnitWithUndo}
          onAddVideo={(u) => {
            builder.addItem(u, "video");
            onMobileEditorOpen(true);
          }}
          onAddQuiz={(u) => {
            builder.openQuizPicker(u);
            onMobileEditorOpen(true);
          }}
          onAddLab={(u) => {
            builder.addItem(u, "lab");
            onMobileEditorOpen(true);
          }}
          onAddAssignment={(u) => {
            builder.addItem(u, "assignment");
            onMobileEditorOpen(true);
          }}
          onMoveLesson={builder.moveLesson}
          onReorderLessons={builder.reorderUnitLessons}
          onMoveLessonToUnit={builder.moveLessonToOtherUnit}
          onDuplicateLesson={builder.duplicateLesson}
          onLessonStatus={builder.setLessonStatus}
          onDeleteLesson={builder.deleteLessonWithUndo}
        />
      </div>

      <div
        className={`${mobileEditorOpen ? "block" : "hidden lg:block"} lg:col-span-7`}
      >
        <button
          type="button"
          onClick={() => onMobileEditorOpen(false)}
          className="mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--sn-border)] bg-[var(--sn-surface)] px-3 text-sm font-bold text-[var(--sn-primary)] lg:hidden"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{extra.mobileBackToTree}</span>
        </button>

        {showCreate && builder.pickerUnitId ? (
          <QuizCreateForm
            copy={shared}
            content={content}
            courses={[course]}
            sections={builder.units}
            lockedPlacement={{
              courseId: course.id,
              sectionId: builder.pickerUnitId,
              subject: course.subject,
              grade: course.grade,
            }}
            onCreate={builder.createInlineQuiz}
            onCancel={builder.cancelCreateQuiz}
          />
        ) : showPicker ? (
          <CourseQuizPicker
            copy={content}
            quizzes={builder.quizzes}
            onPlace={builder.placeQuiz}
            onCreateNew={builder.startCreateQuiz}
          />
        ) : editingQuiz ? (
          <QuizEditPanel
            copy={shared}
            content={content}
            quiz={editingQuiz}
            onSave={() => {
              onEditingQuizId(null);
              showToast(content.quizUpdated);
            }}
            onCancel={() => onEditingQuizId(null)}
          />
        ) : (
          <CourseItemEditor
            copy={copy}
            content={content}
            lesson={builder.selectedLesson}
            quiz={builder.selectedQuiz}
            onSave={builder.saveLesson}
            onDirtyChange={builder.setSaveState}
            onOpenQuizEditor={(qId) => onEditingQuizId(qId)}
            onRemove={(id) => {
              builder.deleteLessonWithUndo(id);
              onMobileEditorOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}
