import {
  authMiddleware,
  mutationGuard,
} from "../../middleware/auth.middleware";
import { createRouter } from "../../openapi/router";
import { studentCoursesRoutes } from "../courses/student-courses.routes";

const router = createRouter();
router.use("*", authMiddleware, mutationGuard);

export const studentRoutes = router.route("/courses", studentCoursesRoutes);
