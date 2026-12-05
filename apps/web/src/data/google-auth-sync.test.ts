import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createTeacher,
  getActiveStudent,
  getActiveTeacher,
  loginTeacherByGoogleEmail,
  setTeacherStatus,
  syncGoogleStudentAccount,
} from "./courses";
import { syncGoogleParentGuardianAccount } from "./parent-guardian-google";
import { readPrototypeState } from "@/lib/prototype-state";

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

describe("Google-only auth store synchronization", () => {
  beforeEach(() => {
    installBrowserStorageMock();
  });

  it("registers passwordless teachers in Admin and matches exact Google email", () => {
    const id = createTeacher({
      name: "Nimali Perera",
      email: "nimali.perera@gmail.com",
      subjects: ["Science"],
    });
    expect(id).toBeTruthy();

    const ok = loginTeacherByGoogleEmail("NIMALI.PERERA@GMAIL.COM");
    expect(ok.status).toBe("ok");
    expect(getActiveTeacher()?.email).toBe("nimali.perera@gmail.com");

    const missing = loginTeacherByGoogleEmail("unregistered@gmail.com");
    expect(missing.status).toBe("not_registered");
    expect(getActiveTeacher()).toBeNull();

    setTeacherStatus(id, "disabled");
    const disabled = loginTeacherByGoogleEmail("nimali.perera@gmail.com");
    expect(disabled.status).toBe("disabled");
  });

  it("registers and reuses Google students without passwords", () => {
    const first = syncGoogleStudentAccount({
      name: "Sahan Silva",
      email: "sahan@gmail.com",
      grade: 10,
    });
    expect(first.email).toBe("sahan@gmail.com");
    expect(first.grade).toBe(10);
    expect(getActiveStudent()?.id).toBe(first.id);

    const second = syncGoogleStudentAccount({
      name: "Sahan Silva",
      email: "SAHAN@GMAIL.COM",
      grade: 11,
    });
    expect(second.id).toBe(first.id);
  });

  it("registers and reuses Google parent guardians without passwords", () => {
    const first = syncGoogleParentGuardianAccount({
      name: "Kamala Silva",
      email: "kamala@gmail.com",
    });
    expect(first.email).toBe("kamala@gmail.com");
    expect(readPrototypeState().activeGuardianId).toBe(first.id);

    const second = syncGoogleParentGuardianAccount({
      name: "Kamala Silva",
      email: "KAMALA@GMAIL.COM",
    });
    expect(second.id).toBe(first.id);
  });
});
