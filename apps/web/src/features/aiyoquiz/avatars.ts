import { AIYO_AVATARS, type AiyoAvatar } from "@repo/contracts";

export { AIYO_AVATARS, type AiyoAvatar };

export function defaultAiyoAvatar(): AiyoAvatar {
  const index = Math.floor(Math.random() * AIYO_AVATARS.length);
  return AIYO_AVATARS[index] ?? AIYO_AVATARS[0];
}

export function isAiyoAvatar(value: string | undefined): value is AiyoAvatar {
  return Boolean(value && (AIYO_AVATARS as readonly string[]).includes(value));
}
