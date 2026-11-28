import { useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { joinAiyoQuiz } from "./api";
import { AiyoMark } from "./aiyo-mark";
import { AIYO_AVATARS, defaultAiyoAvatar, type AiyoAvatar } from "./avatars";
import { saveAiyoPlayer } from "./player-ticket";
import { useAiyoCopy } from "./use-aiyo-copy";

function codeFromLocation() {
  const value = new URLSearchParams(window.location.search).get("code") ?? "";
  return value.slice(0, 6).toUpperCase();
}

const AVATAR_COPY = {
  en: { choose: "Choose an emoji as your avatar", change: "Change avatar" },
  si: { choose: "අවතාරයට ඉමෝජියක් තෝරන්න", change: "අවතාරය වෙනස් කරන්න" },
  ta: {
    choose: "அவதாரத்திற்கு ஈமோஜியைத் தேர்ந்தெடுக்கவும்",
    change: "அவதாரத்தை மாற்று",
  },
};

export function StudentAiyoJoinScreen() {
  const { copy, lang } = useAiyoCopy();
  const phrases = AVATAR_COPY[lang];
  const navigate = useNavigate();
  const presetCode = codeFromLocation();
  const [code, setCode] = useState(presetCode);
  const [avatar, setAvatar] = useState<AiyoAvatar>(defaultAiyoAvatar);
  const [pickAvatar, setPickAvatar] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const codeLocked = /^[A-Z0-9]{6}$/.test(presetCode);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const joinCode = code.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(joinCode)) {
      setError(copy.error);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const ticket = await joinAiyoQuiz({ joinCode, avatar });
      saveAiyoPlayer({ ...ticket, avatar });
      void navigate({ to: "/aiyoquiz/play/$joinCode", params: { joinCode } });
    } catch (err) {
      setError(err instanceof Error ? err.message : copy.error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main
      className="aiyo-slide mx-auto flex min-h-svh w-full max-w-md flex-col bg-white px-6 py-10"
      data-testid="aiyoquiz-join"
    >
      <div className="mb-10 flex justify-center">
        <AiyoMark />
      </div>
      <form
        className="space-y-6"
        onSubmit={(event) => {
          void onSubmit(event);
        }}
      >
        <p className="text-sm text-[var(--as-muted)]">{copy.studentJoinHint}</p>

        <div className="space-y-3">
          <p className="text-sm text-[var(--as-ink)]">{phrases.choose}</p>
          <div className="flex items-center gap-4">
            <span className="text-6xl" aria-hidden>
              {avatar}
            </span>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--as-pink)]"
              onClick={() => setPickAvatar((open) => !open)}
            >
              {phrases.change}
            </button>
          </div>
          {pickAvatar ? (
            <ul className="grid grid-cols-4 gap-2">
              {AIYO_AVATARS.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    className={`flex h-14 w-full items-center justify-center rounded-xl border-2 text-2xl ${
                      item === avatar
                        ? "border-[var(--as-pink)] bg-[var(--as-pink-soft)]"
                        : "border-[var(--as-line)]"
                    }`}
                    onClick={() => {
                      setAvatar(item);
                      setPickAvatar(false);
                    }}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {codeLocked ? null : (
          <label className="block space-y-2">
            <span className="text-sm text-[var(--as-ink)]">
              {copy.joinCode}
            </span>
            <input
              className="min-h-14 w-full rounded-lg border border-[var(--as-line)] px-4 text-center font-mono text-3xl font-black tracking-[0.35em] uppercase"
              value={code}
              maxLength={6}
              autoComplete="off"
              data-testid="aiyoquiz-join-input"
              onChange={(event) => setCode(event.target.value.toUpperCase())}
            />
          </label>
        )}

        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="min-h-12 w-full rounded-lg bg-[var(--as-pink)] text-base font-bold text-white disabled:opacity-60"
        >
          {copy.joinCta}
        </button>
      </form>
    </main>
  );
}
