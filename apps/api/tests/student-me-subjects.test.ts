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

describe("student me subjects", () => {
  it("returns empty subjects by default and persists chosen subjects", async () => {
    const student = await signUp(mockEmail(), "subjects.me@example.com");
    await bindings.DB.prepare("UPDATE user SET role = ? WHERE id = ?")
      .bind("student,user", student.id)
      .run();

    const meRes = await call("/api/v1/student/me", student.token);
    expect(meRes.status, await meRes.clone().text()).toBe(200);
    const me = (await meRes.json()) as {
      data: { subjects: string[] };
    };
    expect(me.data.subjects).toEqual([]);

    const setRes = await call("/api/v1/student/me", student.token, "PATCH", {
      subjects: ["maths", "science", "ict", "maths"],
    });
    expect(setRes.status, await setRes.clone().text()).toBe(200);
    const updated = (await setRes.json()) as {
      data: { subjects: string[] };
    };
    expect(updated.data.subjects).toEqual(["maths", "science", "ict"]);

    const again = await call("/api/v1/student/me", student.token);
    expect(again.status, await again.clone().text()).toBe(200);
    const persisted = (await again.json()) as {
      data: { subjects: string[] };
    };
    expect(persisted.data.subjects).toEqual(["maths", "science", "ict"]);
  });
});
