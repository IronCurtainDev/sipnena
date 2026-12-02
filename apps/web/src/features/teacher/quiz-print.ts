import { pickLocalized, type Question, type Quiz } from "@/data/courses";
import type { AppLanguage } from "@/lib/language";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export function buildQuizPaperHtml(input: {
  quiz: Quiz;
  questions: Question[];
  lang: AppLanguage;
  includeAnswers?: boolean;
}): string {
  const { quiz, questions, lang, includeAnswers = false } = input;
  const title = pickLocalized(quiz.title, lang);
  const meta = [
    "Quiz Paper",
    quiz.subject ?? "",
    quiz.grade ? `Grade ${quiz.grade}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const questionBlocks = questions
    .map((q, i) => {
      const prompt = escapeHtml(pickLocalized(q.prompt, lang));
      const options = q.options
        .map(
          (opt, oi) =>
            `<li><strong>${optionLetter(oi)}.</strong> ${escapeHtml(pickLocalized(opt, lang))}</li>`,
        )
        .join("");
      const answer =
        includeAnswers && q.options[q.correctIndex]
          ? `<p class="answer"><strong>Answer:</strong> ${optionLetter(q.correctIndex)}. ${escapeHtml(pickLocalized(q.options[q.correctIndex], lang))}</p>`
          : "";
      const explanation =
        includeAnswers && pickLocalized(q.explanation, lang)
          ? `<p class="note">${escapeHtml(pickLocalized(q.explanation, lang))}</p>`
          : "";
      return `<section class="q"><h2>Q${i + 1}. ${prompt}</h2><ol class="opts">${options}</ol>${answer}${explanation}</section>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; margin: 32px; color: #111; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    .meta { color: #444; font-size: 13px; margin-bottom: 18px; }
    .q { margin: 0 0 22px; page-break-inside: avoid; }
    .q h2 { font-size: 15px; margin: 0 0 8px; font-weight: 700; }
    .opts { margin: 0; padding-left: 18px; }
    .opts li { margin: 4px 0; font-size: 14px; list-style: none; }
    .answer, .note { font-size: 13px; margin: 8px 0 0; }
    .answer { color: #065f46; }
    .note { color: #444; }
    @media print { body { margin: 16px; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  <p class="meta">${escapeHtml(meta)}</p>
  ${questionBlocks || "<p>No questions linked yet.</p>"}
</body>
</html>`;
}

/** Opens a print dialog for HTML quiz content (Save as PDF from the browser). */
export function printHtmlDocument(html: string): void {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.position = "fixed";
  frame.style.right = "0";
  frame.style.bottom = "0";
  frame.style.width = "0";
  frame.style.height = "0";
  frame.style.border = "0";
  document.body.appendChild(frame);

  const doc = frame.contentDocument;
  if (!doc) {
    document.body.removeChild(frame);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (frame.parentNode) frame.parentNode.removeChild(frame);
    }, 500);
  };

  window.setTimeout(() => {
    try {
      frame.contentWindow?.focus();
      frame.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 250);
}
