import type { AnswerState } from "./aiyo-quiz-scoring";

function listedWords(answer: AnswerState) {
  if (answer.words?.length) return answer.words;
  return answer.word ? [answer.word] : [];
}

function hasControlCharacter(value: string) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

export function normalizeWord(raw: string) {
  const text = raw.replace(/\s+/g, " ").trim();
  if (!text || text.length > 30) return null;
  if (hasControlCharacter(text)) return null;
  if (!/[\p{L}\p{N}]/u.test(text)) return null;
  return text;
}

export function canonicalWord(
  answers: Record<string, AnswerState>,
  raw: string,
) {
  const text = normalizeWord(raw);
  if (!text) return null;
  const key = text.toLocaleLowerCase();
  for (const answer of Object.values(answers)) {
    const hit = listedWords(answer).find(
      (existing) => existing.toLocaleLowerCase() === key,
    );
    if (hit) return hit;
  }
  return text;
}

export function wordCloud(answers: Record<string, AnswerState>) {
  const groups = new Map<string, { text: string; count: number }>();
  for (const answer of Object.values(answers)) {
    for (const text of listedWords(answer)) {
      const key = text.toLocaleLowerCase();
      const existing = groups.get(key);
      if (existing) existing.count += 1;
      else groups.set(key, { text, count: 1 });
    }
  }
  return [...groups.values()].sort(
    (a, b) => b.count - a.count || a.text.localeCompare(b.text),
  );
}
