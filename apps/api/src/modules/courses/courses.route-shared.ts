import { privateSecurity } from "../../openapi/router";

export const json = <T>(schema: T) => ({ "application/json": { schema } });

/** @deprecated Prefer teacherCoursesOpenApi / studentCoursesOpenApi */
export const coursesOpenApi = {
  tags: ["Courses"],
  security: privateSecurity,
};

export const teacherCoursesOpenApi = {
  tags: ["Teacher"],
  security: privateSecurity,
};

export const studentCoursesOpenApi = {
  tags: ["Student"],
  security: privateSecurity,
};

export const courseSessionUserId = (c: {
  get: (k: "session") => { user: { id: string } };
}) => c.get("session").user.id;

export const courseSessionUser = (c: {
  get: (k: "session") => { user: { id: string; name: string } };
}) => c.get("session").user;
