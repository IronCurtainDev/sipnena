import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  loginParentGuardianAccount,
  ParentGuardianMutationError,
  registerParentGuardianAccount,
} from "./parent-guardian-mutations";

function installBrowserStorageMock() {
  const store = new Map<string, string>();
  const localStorageMock = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => {
      store.clear();
    },
  };
  vi.stubGlobal("localStorage", localStorageMock);
  vi.stubGlobal("window", {
    localStorage: localStorageMock,
    dispatchEvent: () => true,
  });
  vi.stubGlobal(
    "CustomEvent",
    class {
      detail: unknown;
      constructor(_type: string, init?: { detail?: unknown }) {
        this.detail = init?.detail;
      }
    },
  );
}

describe("parent guardian login", () => {
  beforeEach(() => {
    installBrowserStorageMock();
  });

  it("logs in a seeded parent with password", () => {
    const guardian = loginParentGuardianAccount(
      "priyani@nenaloka.test",
      "password123",
    );
    expect(guardian.email).toBe("priyani@nenaloka.test");
  });

  it("rejects wrong password", () => {
    expect(() =>
      loginParentGuardianAccount("priyani@nenaloka.test", "wrong-pass"),
    ).toThrow(ParentGuardianMutationError);
  });

  it("registers then logs in with stored password", () => {
    registerParentGuardianAccount({
      name: "New Parent",
      email: "newparent@nenaloka.test",
      password: "password123",
    });
    const guardian = loginParentGuardianAccount(
      "newparent@nenaloka.test",
      "password123",
    );
    expect(guardian.name).toBe("New Parent");
  });
});
