import { LiveAndScheduleScreen } from "@/features/live-schedule/screen";
import { DoubtsAndQaScreen } from "@/features/doubts/screen";
import { StudentComingSoonScreen } from "@/features/student-hubs/coming-soon-screen";

export function PastPapersPage() {
  return (
    <StudentComingSoonScreen
      title="Past papers"
      description="Past-paper packs will appear here after teachers publish them from the CMS. Mock catalogs are no longer shown."
    />
  );
}

export function PastPaperDetailPage() {
  return (
    <StudentComingSoonScreen
      title="Past paper"
      description="Individual past-paper viewers will open here once content is published."
    />
  );
}

export function TermTestsPage() {
  return (
    <StudentComingSoonScreen
      title="Term tests"
      description="Term-test packs need a content library and R2 storage before they go live."
    />
  );
}

export function NotesPage() {
  return (
    <StudentComingSoonScreen
      title="Notes & materials"
      description="Study notes and downloadable materials will ship with the teacher content library."
    />
  );
}

export function CourseMaterialsPage() {
  return (
    <StudentComingSoonScreen
      title="Course materials"
      description="Course file packs will appear here when teachers attach materials to published courses."
    />
  );
}

export function LiveClassesPage() {
  return <LiveAndScheduleScreen defaultTab="live" />;
}

export function SchedulePage() {
  return <LiveAndScheduleScreen defaultTab="timetable" />;
}

export function DoubtsPage() {
  return <DoubtsAndQaScreen />;
}

export function CourseQaPage() {
  return <DoubtsAndQaScreen courseScoped />;
}
