import { useCallback, useEffect, useRef } from "react";
import type { WatchProgressPayload } from "./watch-session-tracker";

/** Ensures onLessonFinished fires once per video source. */
export function useLessonFinishedGuard(
  src: string | undefined,
  onLessonFinished?: (payload?: WatchProgressPayload) => void,
) {
  const finishedRef = useRef(false);
  const onLessonFinishedRef = useRef(onLessonFinished);

  useEffect(() => {
    onLessonFinishedRef.current = onLessonFinished;
  }, [onLessonFinished]);

  useEffect(() => {
    finishedRef.current = false;
  }, [src]);

  return useCallback((payload?: WatchProgressPayload) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onLessonFinishedRef.current?.(payload);
  }, []);
}
