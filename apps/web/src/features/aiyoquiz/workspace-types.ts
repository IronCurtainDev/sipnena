import type { AiyoGrade, AiyoQuiz } from "@repo/contracts";
import type { AudienceFilter } from "./catalogue";
import type { AiyoCopy } from "./strings";
import type { AiyoStudioCopy } from "./studio-strings";
import type { AiyoSubject } from "./types";

export type WorkspaceMode =
  | { kind: "list" }
  | { kind: "create" }
  | { kind: "import" }
  | { kind: "edit"; id: string }
  | {
      kind: "host";
      quizId: string;
      joinCode: string;
      sessionId: string;
      quizTitle: string;
    };

export type TeacherWorkspaceProps = {
  copy: AiyoCopy;
  studio: AiyoStudioCopy;
  quizzes: AiyoQuiz[];
  audience: AudienceFilter;
  gradeFilter: "all" | AiyoGrade;
  subjectFilter: "all" | AiyoSubject;
  onAudience: (value: AudienceFilter) => void;
  onGradeFilter: (value: "all" | AiyoGrade) => void;
  onSubjectFilter: (value: "all" | AiyoSubject) => void;
  refreshing?: boolean;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  onRefresh: () => Promise<void>;
  onQuizzesChange: (updater: (prev: AiyoQuiz[]) => AiyoQuiz[]) => void;
  onError: (message: string) => void;
  onNotice: (message: string) => void;
};
