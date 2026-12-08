import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Loader2 } from "lucide-react";
import { useStudentMe } from "@/features/student/use-student-me";
import { getAiyoJoinInfo, joinAiyoQuiz } from "./api";
import { AiyoMark } from "./aiyo-mark";
import { defaultAiyoAvatar, type AiyoAvatar } from "./avatars";
import { AiyoJoinAvatarPicker } from "./join-avatar-picker";
import { AiyoJoinHeroPanel } from "./join-hero-panel";
import { AiyoJoinProfileName } from "./join-profile-name";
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
  const { data: me, isPending: mePending } = useStudentMe();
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
        to: "/student/aiyoquiz/play/$joinCode",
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
        to: "/student/aiyoquiz/play/$joinCode",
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
      className="aiyo-slide flex min-h-svh w-full flex-col bg-[var(--as-stage)] bg-[radial-gradient(circle_at_1px_1px,rgba(26,26,26,0.07)_1px,transparent_0)] bg-[length:22px_22px] sm:items-center sm:justify-center sm:p-6 lg:p-10"
      data-testid="aiyoquiz-join"
    >
      <div className="grid w-full flex-1 grid-cols-1 overflow-hidden bg-white sm:flex-none sm:max-w-3xl sm:rounded-[2rem] sm:border sm:border-[var(--as-line)] sm:shadow-[0_30px_80px_-48px_rgba(26,26,26,0.55)] md:grid-cols-2 lg:max-w-5xl lg:grid-cols-[1.05fr_1fr]">
        <AiyoJoinHeroPanel />

        <div className="flex flex-col justify-center px-5 py-8 sm:px-8 sm:py-10 md:px-6 lg:px-10 xl:px-12">
          <div className="mx-auto w-full max-w-md">
            <header className="mb-6">
              <span className="mb-5 inline-flex rounded-2xl bg-[var(--as-pink-soft)]/50 p-3 md:hidden">
                <AiyoMark />
              </span>
              <p className="text-[11px] font-black tracking-[0.2em] text-[var(--as-pink)] uppercase">
                Student entry
              </p>
              <h1 className="mt-1.5 text-3xl font-black tracking-tight text-[var(--as-ink)] sm:text-4xl">
                Join a live quiz
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--as-muted)]">
                {copy.studentJoinHint}
              </p>
            </header>

            <form className="space-y-5" onSubmit={(e) => void onSubmit(e)}>
              <AiyoJoinStatusBanner
                info={activeInfo}
                infoError={error ? "" : activeInfoError}
                loading={loadingInfo}
                onRefresh={() => void fetchInfo(normalizedCode)}
              />

              <AiyoJoinProfileName
                name={me?.name}
                loading={mePending}
                label={copy.nickname}
              />

              <AiyoJoinAvatarPicker
                avatar={avatar}
                open={pickAvatar}
                onToggle={() => setPickAvatar((open) => !open)}
                onSelect={(item) => {
                  setAvatar(item);
                  setPickAvatar(false);
                }}
              />

              {codeLocked ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--as-line)] bg-white px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-wide text-[var(--as-muted)] uppercase">
                      {copy.joinCode}
                    </p>
                    <p className="font-mono text-2xl font-black tracking-[0.25em] text-[var(--as-ink)]">
                      {normalizedCode}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    Ready
                  </span>
                </div>
              ) : (
                <label className="block space-y-2">
                  <span className="flex items-center justify-between gap-2 text-sm font-bold text-[var(--as-ink)]">
                    <span>{copy.joinCode}</span>
                    <span className="text-xs font-medium text-[var(--as-muted)]">
                      {normalizedCode.length}/6 characters
                    </span>
                  </span>
                  <input
                    ref={inputRef}
                    className={`min-h-14 w-full rounded-2xl border-2 px-4 text-center font-mono text-2xl font-black tracking-[0.28em] uppercase outline-none transition-colors sm:text-3xl ${
                      error?.codeIssue
                        ? "border-red-400 bg-red-50/30 focus:border-red-500"
                        : "border-[var(--as-line)] bg-white focus:border-[var(--as-pink)]"
                    }`}
                    value={code}
                    maxLength={6}
                    placeholder="ABC123"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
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
                  <span className="block text-xs leading-relaxed text-[var(--as-muted)]">
                    6 letters or numbers, like ABC123.
                  </span>
                </label>
              )}

              <AiyoJoinErrorAlert error={error} />

              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--as-pink)] px-5 text-base font-extrabold text-white shadow-[0_14px_28px_-14px_rgba(255,45,120,0.85)] transition-transform hover:bg-[#e62068] active:scale-[0.98] disabled:opacity-60"
              >
                {copy.joinCta}
                {busy ? (
                  <Loader2 className="size-5 animate-spin" aria-hidden />
                ) : (
                  <ArrowRight className="size-5" aria-hidden />
                )}
              </button>

              <p className="text-center text-xs leading-relaxed text-[var(--as-muted)]">
                Your teacher&apos;s screen shows the join code.
              </p>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
