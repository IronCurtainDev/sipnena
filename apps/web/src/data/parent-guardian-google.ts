import {
  readPrototypeState,
  updatePrototypeState,
} from "@/lib/prototype-state";
import { initialsFromName, shortNameFromFull } from "./parent-guardian-links";
import { ParentGuardianMutationError } from "./parent-guardian-mutations";
import type { ParentGuardianAccount } from "./parent-link-types";

/** Attach or register a Google-authenticated parent guardian by email. */
export function syncGoogleParentGuardianAccount(input: {
  name?: string | null;
  email: string;
}): ParentGuardianAccount {
  const email = input.email.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    throw new ParentGuardianMutationError("Valid Google email is required");
  }
  const state = readPrototypeState();
  const existing = state.parentGuardians.find(
    (g) => g.email.toLowerCase() === email,
  );
  if (existing) {
    updatePrototypeState((prev) => ({
      ...prev,
      role: "parent",
      activeGuardianId: existing.id,
    }));
    return existing;
  }

  const displayName =
    input.name?.trim() || email.split("@")[0] || "Parent / Guardian";
  const id = `guard-${Date.now()}`;
  const guardian: ParentGuardianAccount = {
    id,
    name: displayName,
    email,
    shortName: shortNameFromFull(displayName),
    initials: initialsFromName(displayName),
  };
  updatePrototypeState((prev) => ({
    ...prev,
    role: "parent",
    activeGuardianId: id,
    parentGuardians: [guardian, ...prev.parentGuardians],
  }));
  return guardian;
}
