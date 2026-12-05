import { useCallback } from "react";
import { useNavigate } from "@tanstack/react-router";
import { authClient } from "@/lib/auth/client";
import {
  useAccessRequestMutation,
  useSelfEnrollMutation,
  useStudentEnrollments,
} from "@/features/student/use-student-courses";

/** Opens enroll modal, or redirects to create-account when unsigned. */
export function useCourseEnroll(
  courseId: string | undefined,
  showToast: (msg: string) => void,
  setModal: (open: boolean) => void,
  setSuccess: (ok: boolean) => void,
) {
  const navigate = useNavigate();
  const { data: session } = authClient.useSession();
  const enrollments = useStudentEnrollments();
  const selfEnroll = useSelfEnrollMutation();
  const accessRequest = useAccessRequestMutation();

  const beginEnroll = useCallback(() => {
    if (!courseId) return;
    if (!session?.user) {
      void navigate({
        to: "/create-account",
        search: { redirect: `/student/courses/${courseId}` },
      });
      return;
    }
    const enrolled = (enrollments.data?.data ?? []).some(
      (row) => row.courseId === courseId,
    );
    if (enrolled) {
      setModal(true);
      setSuccess(true);
      return;
    }
    setModal(true);
    setSuccess(false);
  }, [
    courseId,
    enrollments.data?.data,
    navigate,
    session?.user,
    setModal,
    setSuccess,
  ]);

  const confirmEnroll = useCallback(() => {
    if (!courseId) return;
    void selfEnroll
      .mutateAsync(courseId)
      .then(() => setSuccess(true))
      .catch((err: unknown) => {
        const message =
          err instanceof Error
            ? err.message
            : "Could not enroll in this course.";
        showToast(message);
        if (message.toLowerCase().includes("sign in")) {
          void navigate({
            to: "/create-account",
            search: { redirect: `/student/courses/${courseId}` },
          });
        }
      });
  }, [courseId, navigate, selfEnroll, setSuccess, showToast]);

  const handleRequestAccess = useCallback(() => {
    if (!courseId) return;
    void accessRequest
      .mutateAsync(courseId)
      .then(() => showToast("Access request sent to the teacher."))
      .catch((err: unknown) => {
        showToast(
          err instanceof Error ? err.message : "Could not send access request.",
        );
      });
  }, [accessRequest, courseId, showToast]);

  return { beginEnroll, confirmEnroll, handleRequestAccess };
}
