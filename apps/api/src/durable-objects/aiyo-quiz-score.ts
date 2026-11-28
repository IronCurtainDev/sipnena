export type ScoreRule = {
  maxPoints: number;
  minPoints: number;
  timeLimitSeconds: number;
  fasterAnswers: boolean;
};

function clampInt(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number,
) {
  if (typeof value !== "number" || !Number.isInteger(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

/** Defaults match the editor: 100 down to 50 across the time limit. */
export function questionScoreRule(
  question?: Partial<ScoreRule> | null,
): ScoreRule {
  const maxPoints = clampInt(question?.maxPoints, 1, 1000, 100);
  const minPoints = Math.min(
    clampInt(question?.minPoints, 0, 1000, 50),
    maxPoints,
  );
  return {
    maxPoints,
    minPoints,
    timeLimitSeconds: clampInt(question?.timeLimitSeconds, 5, 180, 30),
    fasterAnswers: question?.fasterAnswers !== false,
  };
}

export function questionLimitSeconds(question?: Partial<ScoreRule> | null) {
  return questionScoreRule(question).timeLimitSeconds;
}

/** Wrong is 0. Correct slides from max to min, or stays at max when speed is off. */
export function scoreAnswer(
  correct: boolean,
  elapsedMs: number,
  rule?: Partial<ScoreRule> | null,
) {
  if (!correct) return 0;
  const resolved = questionScoreRule(rule);
  if (!resolved.fasterAnswers) return resolved.maxPoints;
  const windowMs = resolved.timeLimitSeconds * 1000;
  const ratio = Math.min(1, Math.max(0, elapsedMs) / windowMs);
  const span = resolved.maxPoints - resolved.minPoints;
  return Math.round(resolved.maxPoints - ratio * span);
}
