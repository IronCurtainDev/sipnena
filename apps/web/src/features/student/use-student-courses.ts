import { useMutation, useQueries, useQuery } from "@tanstack/react-query";
import {
  createStudentAccessRequest,
  createStudentDoubt,
  getStudentCourse,
  listStudentAnnouncements,
  listStudentCatalog,
  listStudentDoubts,
  listStudentEnrollments,
  listStudentLiveSessions,
  listStudentProgress,
  listStudentSubmissions,
  selfEnrollStudent,
  submitStudentAssignment,
  upvoteStudentDoubt,
  upsertStudentProgress,
  type StudentCatalogFilters,
} from "./api-student-courses";
import { studentKeys } from "./student-query-keys";

export function useStudentCatalog(filters: StudentCatalogFilters = {}) {
  return useQuery({
    queryKey: studentKeys.catalog(filters),
    queryFn: () => listStudentCatalog(filters),
    staleTime: 30_000,
  });
}

export function useStudentEnrollments() {
  return useQuery({
    queryKey: studentKeys.enrollments(),
    queryFn: () => listStudentEnrollments(),
    staleTime: 30_000,
  });
}

export function useStudentCourse(courseId: string | undefined) {
  return useQuery({
    queryKey: studentKeys.course(courseId ?? ""),
    queryFn: () => getStudentCourse(courseId!),
    enabled: Boolean(courseId),
    staleTime: 30_000,
    retry: false,
  });
}

export function useStudentLiveSessions(courseId?: string | null) {
  return useQuery({
    queryKey: studentKeys.liveSessions(courseId),
    queryFn: () =>
      listStudentLiveSessions(courseId ? { courseId } : { limit: 50 }),
    staleTime: 30_000,
  });
}

export function useStudentProgress(
  courseId?: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: studentKeys.progress(courseId),
    queryFn: () => listStudentProgress(courseId ? { courseId } : {}),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useStudentAnnouncements(courseId?: string | null) {
  return useQuery({
    queryKey: studentKeys.announcements(courseId),
    queryFn: () =>
      listStudentAnnouncements(courseId ? { courseId } : { limit: 10 }),
    staleTime: 30_000,
  });
}

export function useStudentDoubts(
  courseId?: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: studentKeys.doubts(courseId),
    queryFn: () => listStudentDoubts(courseId ? { courseId } : {}),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useStudentSubmissions(
  courseId?: string | null,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: studentKeys.submissions(courseId),
    queryFn: () => listStudentSubmissions(courseId ? { courseId } : {}),
    enabled: options?.enabled ?? true,
    staleTime: 15_000,
  });
}

export function useStudentCoursesByIds(courseIds: string[]) {
  return useQueries({
    queries: courseIds.map((courseId) => ({
      queryKey: studentKeys.course(courseId),
      queryFn: () => getStudentCourse(courseId),
      staleTime: 60_000,
      retry: false,
    })),
  });
}

export function useSelfEnrollMutation() {
  return useMutation({ mutationFn: selfEnrollStudent });
}

export function useAccessRequestMutation() {
  return useMutation({ mutationFn: createStudentAccessRequest });
}

export function useUpsertProgressMutation() {
  return useMutation({
    mutationFn: (input: Parameters<typeof upsertStudentProgress>[0]) =>
      upsertStudentProgress(input),
  });
}

export function useCreateDoubtMutation() {
  return useMutation({ mutationFn: createStudentDoubt });
}

export function useUpvoteDoubtMutation() {
  return useMutation({ mutationFn: upvoteStudentDoubt });
}

export function useSubmitAssignmentMutation() {
  return useMutation({ mutationFn: submitStudentAssignment });
}
