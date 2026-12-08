import type {
  CourseStoreState,
  StudentAccount,
  TeacherAccount,
} from "./course-types";
import { PARENT_LINKED_CHILDREN } from "./parent-linked-students";

/** Default teacher account for local testing only. */
export const DEFAULT_TEST_TEACHER: TeacherAccount = {
  id: "tt-test-default",
  name: "Test Teacher",
  email: "teacher@nenaloka.test",
  password: "password123",
  subjects: ["Science", "Mathematics", "ICT", "History"],
  avatarInitials: "TT",
  avatarUrl: "/teachers/tt-test-default.jpg",
  status: "active",
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

/** Default student account for local testing only. */
export const DEFAULT_TEST_STUDENT: StudentAccount = {
  id: "stu-test-default",
  name: "Test Student",
  email: "student@nenaloka.test",
  password: "password123",
  grade: 8,
  medium: "en",
  avatarInitials: "TS",
  xp: 0,
};

/** Fresh store — test accounts plus linked parent-portal children. */
export const INITIAL_COURSE_STORE: CourseStoreState = {
  version: 2,
  activeStudentId: null,
  activeTeacherId: DEFAULT_TEST_TEACHER.id,
  teachers: [DEFAULT_TEST_TEACHER],
  courses: [],
  units: [],
  lessons: [],
  quizzes: [],
  questions: [],
  classes: [],
  students: [DEFAULT_TEST_STUDENT, ...PARENT_LINKED_CHILDREN],
  enrollments: [],
  accessRequests: [],
  progress: [],
  assignments: [],
  submissions: [],
  announcements: [],
  notifications: [],
  streakDays: 0,
  streakFreezeUsedThisWeek: false,
  lastStudyDate: "",
  leaderboardOptIn: false,
};
