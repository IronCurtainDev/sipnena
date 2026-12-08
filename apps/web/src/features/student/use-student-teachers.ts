import { useQuery } from "@tanstack/react-query";
import { getStudentTeacher, listStudentTeachers } from "./api-student-teachers";
import { studentKeys } from "./student-query-keys";

export function useStudentTeachers(filters: { search?: string } = {}) {
  return useQuery({
    queryKey: studentKeys.teachers(filters),
    queryFn: () => listStudentTeachers(filters),
    staleTime: 60_000,
  });
}

export function useStudentTeacher(teacherId: string | undefined) {
  return useQuery({
    queryKey: studentKeys.teacher(teacherId ?? ""),
    queryFn: () => getStudentTeacher(teacherId!),
    enabled: Boolean(teacherId),
    staleTime: 60_000,
    retry: false,
  });
}
