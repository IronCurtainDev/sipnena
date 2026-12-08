import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function usePlayerShortcuts(handlers: {
  onTogglePlay: () => void;
  onSeekBy: (delta: number) => void;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
}) {
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const key = e.key.toLowerCase();
      if (key === "k") {
        e.preventDefault();
        ref.current.onTogglePlay();
      } else if (key === "j") {
        e.preventDefault();
        ref.current.onSeekBy(-10);
      } else if (key === "l") {
        e.preventDefault();
        ref.current.onSeekBy(10);
      } else if (key === "m") {
        e.preventDefault();
        ref.current.onToggleMute();
      } else if (key === "f") {
        e.preventDefault();
        ref.current.onToggleFullscreen();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function useFullscreenShell(shellRef: RefObject<HTMLDivElement | null>) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(document.fullscreenElement === shellRef.current);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, [shellRef]);

  const toggleFullscreen = useCallback(() => {
    const shell = shellRef.current;
    if (!shell) return;
    if (document.fullscreenElement === shell) {
      void document.exitFullscreen().catch(() => undefined);
      return;
    }
    void shell.requestFullscreen().catch(() => undefined);
  }, [shellRef]);

  return { isFullscreen, toggleFullscreen };
}
