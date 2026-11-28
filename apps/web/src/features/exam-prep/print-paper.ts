import {
  pickLocalized,
  type Question,
  type Quiz,
} from "@/data/courses";
import type { AppLanguage } from "@/lib/language";
import type { ManagedPaper } from "./store";
import { PAPER_KIND_LABELS } from "./store";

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
  paper?: ManagedPaper;
  quiz: Quiz;
  questions: Question[];
  lang: AppLanguage;
  includeAnswers?: boolean;
}): string {
  const { paper, quiz, questions, lang, includeAnswers = false } = input;
  const title = paper?.title ?? pickLocalized(quiz.title, lang);
  const meta = [
    paper ? PAPER_KIND_LABELS[paper.category] : "Quiz Paper",
    paper?.subject ?? quiz.subject ?? "",
    paper ? `Grade ${paper.grade}` : quiz.grade ? `Grade ${quiz.grade}` : "",
    paper?.medium,
    paper?.year ? String(paper.year) : undefined,
    paper?.durationMinutes ? `${paper.durationMinutes} min` : undefined,
    paper?.totalMarks ? `${paper.totalMarks} marks` : undefined,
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

  const scheme =
    paper?.markingSchemeNote
      ? `<p class="scheme"><strong>Marking scheme:</strong> ${escapeHtml(paper.markingSchemeNote)}</p>`
      : "";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; margin: 32px; color: #111; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    .meta { color: #444; font-size: 13px; margin-bottom: 18px; }
    .scheme { font-size: 13px; margin-bottom: 20px; padding: 10px; border: 1px solid #ddd; }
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
  ${scheme}
  ${questionBlocks || "<p>No questions linked yet.</p>"}
</body>
</html>`;
}

export function buildPaperCoverHtml(paper: ManagedPaper): string {
  const meta = [
    PAPER_KIND_LABELS[paper.category],
    paper.subject,
    `Grade ${paper.grade}`,
    paper.medium,
    String(paper.year),
    paper.term,
    paper.province,
    `${paper.durationMinutes} min`,
    `${paper.totalMarks} marks`,
    paper.paperType,
  ]
    .filter(Boolean)
    .join(" · ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(paper.title)}</title>
  <style>
    body { font-family: Georgia, "Times New Roman", serif; margin: 40px; color: #111; }
    h1 { font-size: 26px; margin-bottom: 8px; }
    .meta { color: #444; font-size: 14px; margin-bottom: 24px; }
    .box { border: 1px solid #ccc; padding: 16px; font-size: 14px; }
    @media print { body { margin: 20px; } }
  </style>
</head>
<body>
  <h1>${escapeHtml(paper.title)}</h1>
  <p class="meta">${escapeHtml(meta)}</p>
  <div class="box">
    <p><strong>Marking scheme / teacher note</strong></p>
    <p>${escapeHtml(paper.markingSchemeNote || "No marking scheme note yet.")}</p>
    <p style="margin-top:18px">Link a quiz on this paper to print full MCQ questions.</p>
  </div>
</body>
</html>`;
}

/** Opens a print dialog for HTML paper content (Save as PDF from the browser). */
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
