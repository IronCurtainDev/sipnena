import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { getAiyoJoinInfo, joinAiyoQuiz } from "./api";
import { AiyoMark } from "./aiyo-mark";
import { AIYO_AVATARS, defaultAiyoAvatar, type AiyoAvatar } from "./avatars";
import {
  AiyoJoinErrorAlert,
  AiyoJoinStatusBanner,
  friendlyJoinSubmitError,
  type JoinError,
  type JoinInfo,
} from "./join-screen-status";
import { readAiyoPlayer, saveAiyoPlayer } from "./player-ticket";
import { useAiyoCopy } from "./use-aiyo-copy";

function codeFromLocation() {
  const value = new URLSearchParams(window.location.search).get("code") ?? "";
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
}

type InfoErrorState = { code: string; message: string } | null;

export function StudentAiyoJoinScreen() {
  const { copy } = useAiyoCopy();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const presetCode = codeFromLocation();
  const [code, setCode] = useState(presetCode);
  const [avatar, setAvatar] = useState<AiyoAvatar>(defaultAiyoAvatar);
  const [pickAvatar, setPickAvatar] = useState(false);
  const [joinInfo, setJoinInfo] = useState<JoinInfo | null>(null);
  const [infoError, setInfoError] = useState<InfoErrorState>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [error, setError] = useState<JoinError>(null);
  const [busy, setBusy] = useState(false);

  const normalizedCode = code.trim().toUpperCase();
  const validCode = /^[A-Z0-9]{6}$/.test(normalizedCode);
  const codeLocked = /^[A-Z0-9]{6}$/.test(presetCode);
  const activeInfo =
    validCode && joinInfo?.joinCode === normalizedCode ? joinInfo : null;
  const activeInfoError =
    validCode && infoError?.code === normalizedCode ? infoError.message : "";

  const fetchInfo = useCallback(async (targetCode: string) => {
    setLoadingInfo(true);
    setInfoError(null);
    try {
      setJoinInfo(await getAiyoJoinInfo(targetCode));
    } catch (err) {
      setJoinInfo(null);
      setInfoError({
        code: targetCode,
        message: err instanceof Error ? err.message : "",
      });
    } finally {
      setLoadingInfo(false);
    }
  }, []);

  useEffect(() => {
    if (!validCode) return;
    const existing = readAiyoPlayer(normalizedCode);
    if (existing) {
      void navigate({
        to: "/aiyoquiz/play/$joinCode",
        params: { joinCode: normalizedCode },
      });
      return;
    }
    let cancelled = false;
    void getAiyoJoinInfo(normalizedCode)
      .then((next) => {
        if (!cancelled) {
          setJoinInfo(next);
          setInfoError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setJoinInfo(null);
          setInfoError({
            code: normalizedCode,
            message: err instanceof Error ? err.message : "",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [normalizedCode, validCode, navigate]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!normalizedCode) {
      setError({
        title: "Enter a join code",
        detail: "Type the 6-character code shown on your teacher's screen.",
        codeIssue: true,
      });
      inputRef.current?.focus();
      return;
    }
    if (!validCode) {
      setError({
        title: "Join code must be 6 characters",
        detail: `You entered ${normalizedCode.length} of 6 characters. Check the full code on your teacher's screen.`,
        codeIssue: true,
      });
      inputRef.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const ticket = await joinAiyoQuiz({ joinCode: normalizedCode, avatar });
      saveAiyoPlayer({ ...ticket, avatar });
      void navigate({
        to: "/aiyoquiz/play/$joinCode",
        params: { joinCode: normalizedCode },
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setError(friendlyJoinSubmitError(msg, normalizedCode));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main
      className="aiyo-slide mx-auto flex min-h-svh w-full max-w-md flex-col bg-white px-6 py-10"
      data-testid="aiyoquiz-join"
    >
      <div className="mb-8 flex justify-center">
        <AiyoMark />
      </div>
      <form className="space-y-6" onSubmit={(e) => void onSubmit(e)}>
        <p className="text-sm text-[var(--as-muted)]">{copy.studentJoinHint}</p>

        <AiyoJoinStatusBanner
          info={activeInfo}
          infoError={error ? "" : activeInfoError}
          loading={loadingInfo}
          onRefresh={() => void fetchInfo(normalizedCode)}
        />

        <div className="space-y-3">
          <p className="text-sm text-[var(--as-ink)]">
            Choose an emoji as your avatar
          </p>
          <div className="flex items-center gap-4">
            <span className="text-6xl" aria-hidden>
              {avatar}
            </span>
            <button
              type="button"
              className="text-sm font-semibold text-[var(--as-pink)]"
              onClick={() => setPickAvatar((open) => !open)}
            >
              Change avatar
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
            <span className="flex items-center justify-between text-sm font-semibold text-[var(--as-ink)]">
              <span>{copy.joinCode}</span>
              <span className="text-xs font-medium text-[var(--as-muted)]">
                {normalizedCode.length}/6 characters
              </span>
            </span>
            <input
              ref={inputRef}
              className={`min-h-14 w-full rounded-xl border-2 px-4 text-center font-mono text-3xl font-black tracking-[0.35em] uppercase outline-none transition-colors ${
                error?.codeIssue
                  ? "border-red-400 bg-red-50/30 focus:border-red-500"
                  : "border-[var(--as-line)] bg-white focus:border-[var(--as-pink)]"
              }`}
              value={code}
              maxLength={6}
              placeholder="ABC123"
              autoComplete="off"
              aria-invalid={Boolean(error?.codeIssue)}
              data-testid="aiyoquiz-join-input"
              onChange={(event) => {
                const cleaned = event.target.value
                  .toUpperCase()
                  .replace(/[^A-Z0-9]/g, "")
                  .slice(0, 6);
                setCode(cleaned);
                if (error) setError(null);
              }}
            />
          </label>
        )}

        <AiyoJoinErrorAlert error={error} />

        <button
          type="submit"
          disabled={busy}
          className="min-h-12 w-full rounded-xl bg-[var(--as-pink)] text-base font-bold text-white transition-transform active:scale-[0.98] disabled:opacity-60"
        >
          {copy.joinCta}
        </button>
      </form>
    </main>
  );
}
