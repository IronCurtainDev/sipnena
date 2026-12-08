import { describe, expect, it } from "vitest";
import { bindings, mockEmail, origin, request, signUp } from "./helpers";

function call(path: string, token: string, method = "GET", body?: object) {
  return request(path, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      origin,
      ...(body ? { "content-type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

describe("student me name lock", () => {
  it("locks name after the first student set and rejects later changes", async () => {
    const student = await signUp(mockEmail(), "name.lock@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();

    const meRes = await call("/api/v1/student/me", student.token);
    expect(meRes.status, await meRes.clone().text()).toBe(200);
    const me = (await meRes.json()) as {
      data: { name: string; nameLocked: boolean };
    };
    expect(me.data.nameLocked).toBe(false);

    const setRes = await call("/api/v1/student/me", student.token, "PATCH", {
      name: "Kasun Perera",
    });
    expect(setRes.status, await setRes.clone().text()).toBe(200);
    const locked = (await setRes.json()) as {
      data: { name: string; nameLocked: boolean; avatarInitials: string };
    };
    expect(locked.data.name).toBe("Kasun Perera");
    expect(locked.data.nameLocked).toBe(true);
    expect(locked.data.avatarInitials).toMatch(/K/i);

    const retry = await call("/api/v1/student/me", student.token, "PATCH", {
      name: "Another Name",
    });
    expect(retry.status, await retry.clone().text()).toBe(403);
    const err = (await retry.json()) as { error: { code: string } };
    expect(err.error.code).toBe("NAME_LOCKED");

    const gradeRes = await call("/api/v1/student/me", student.token, "PATCH", {
      grade: 9,
    });
    expect(gradeRes.status, await gradeRes.clone().text()).toBe(200);
    const afterGrade = (await gradeRes.json()) as {
      data: { name: string; grade: number; nameLocked: boolean };
    };
    expect(afterGrade.data.name).toBe("Kasun Perera");
    expect(afterGrade.data.grade).toBe(9);
    expect(afterGrade.data.nameLocked).toBe(true);
  });
});
