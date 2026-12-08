import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
const getMyAccess = vi.fn();

vi.mock("./client", () => ({
  authClient: { getSession: (...args: unknown[]) => getSession(...args) },
}));

vi.mock("@/features/access/api", () => ({
  getMyAccess: (...args: unknown[]) => getMyAccess(...args),
}));

vi.mock("@/features/access/use-access", () => ({
  adminAreaPermissions: ["teacher:list", "student:list"],
}));

import {
  rejectAdminPortalAccess,
  requireParentSession,
  requireStudentSession,
  requireTeacherSession,
} from "./route-guards";

const location = { href: "/teacher" } as never;

function session(role: string | null) {
  if (!role) return { data: null, error: null };
  return { data: { user: { role } }, error: null };
}

function redirectTo(error: unknown) {
  expect(error).toMatchObject({ options: { to: expect.any(String) } });
  return (error as { options: { to: string } }).options.to;
}

beforeEach(() => {
  getSession.mockReset();
  getMyAccess.mockReset();
});

describe("rejectAdminPortalAccess", () => {
  it("allows signed-out visitors", async () => {
    getSession.mockResolvedValue(session(null));
    await expect(rejectAdminPortalAccess()).resolves.toBeUndefined();
  });

  it("allows non-admin sessions", async () => {
    getSession.mockResolvedValue(session("teacher"));
    await expect(rejectAdminPortalAccess()).resolves.toBeUndefined();
  });

  it("redirects admin sessions to /admin", async () => {
    getSession.mockResolvedValue(session("admin"));
    await expect(rejectAdminPortalAccess()).rejects.toSatisfy(
      (error) => redirectTo(error) === "/admin",
    );
  });
});

describe("portal role guards", () => {
  it("redirects admin away from teacher, student, and parent portals", async () => {
    getSession.mockResolvedValue(session("admin"));
    await expect(requireTeacherSession({ location })).rejects.toSatisfy(
      (error) => redirectTo(error) === "/admin",
    );
    await expect(requireStudentSession({ location })).rejects.toSatisfy(
      (error) => redirectTo(error) === "/admin",
    );
    await expect(requireParentSession({ location })).rejects.toSatisfy(
      (error) => redirectTo(error) === "/admin",
    );
  });

  it("still allows the matching portal role", async () => {
    getSession.mockResolvedValue(session("teacher"));
    await expect(requireTeacherSession({ location })).resolves.toBeUndefined();

    getSession.mockResolvedValue(session("student"));
    await expect(requireStudentSession({ location })).resolves.toBeUndefined();

    getSession.mockResolvedValue(session("parent"));
    await expect(requireParentSession({ location })).resolves.toBeUndefined();
  });

  it("rejects the wrong portal role without treating admin as a bypass", async () => {
    getSession.mockResolvedValue(session("parent"));
    await expect(requireTeacherSession({ location })).rejects.toSatisfy(
      (error) => redirectTo(error) === "/login/teacher",
    );
  });
});
