# AiyoQuiz (live classroom quizzes)

Standalone live quizzes for school Grades 1–13 and adult learning (common adult subjects, not school-grade curriculum). Not connected to Exam Prep or course quizzes.

## Module boundary (do not mix with NenaLoka)

AiyoQuiz owns its own grade/subject model. Keep it separate from NenaLoka’s Grades 6–11 course, syllabus, and onboarding subject pickers.

| Concern     | AiyoQuiz (this module)                                                                                                  | NenaLoka main product                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Grades      | `AIYO_GRADES` 1–13 + `learnerGroup` `school` \| `adult` in `packages/contracts/src/aiyoquiz/`                           | Client `Grade` 6–11 in `apps/web/src/data/course-types.ts` and related UI                    |
| Subjects    | `AIYO_SUBJECTS` + banded lists in `apps/web/src/features/aiyoquiz/catalogue.ts` (school bands vs adult common subjects) | Course/syllabus/pick-subjects configs under `apps/web/src/data` and `features/pick-subjects` |
| Persistence | Columns on `aiyo_quiz` (`grade`, `learner_group`, `subject`) — free text/int validated by AiyoQuiz contracts only       | No shared D1 curriculum tables; syllabus lives in client storage                             |

Same Worker and same D1 binding as the rest of the MVP (`DB`), but only `aiyo_*` tables and `/api/v1/aiyoquiz/*`. Do not import course-types, syllabus-store, or pick-subjects into AiyoQuiz. Do not reuse `AIYO_GRADES` / `AIYO_SUBJECTS` for NenaLoka course or NIE syllabus UI.

Teachers open **AiyoQuiz** from the teacher menu. It opens `/aiyoquiz/studio` in a new tab. The library and the editor share the white-and-magenta AiyoSlide shell. Each quiz has one join code, shown on its card, and that code does not change when the teacher presents again. Editing one quiz is a full-viewport shell: left thumbnails (**New slide** → Quiz: Pick Answer or Word cloud, plus a leaderboard thumb after each pick-answer slide), a white slide in the center, and a Content panel for the prompt, options, max/min points, faster-answers toggle, and time limit. **Present** saves the quiz as ready and opens the projector. If the title is empty it becomes “Untitled quiz”. If no question is complete, Present stays on the editor and says so. **Host live** from the library opens that same projector and the same join code. The join strip shows `/aiyoquiz/join?code=XXXXXX`, a QR code, and the AiyoSlide mark. Students open that link (redirects to `/student/aiyoquiz/join`), sign into the student portal if needed, pick an emoji avatar, and join with the name from their `/student/me` profile. They wait on “Get ready to play!”. Anonymous join is not allowed. Language stays Sinhala, Tamil, or English from the saved preference.

The live show uses short classroom SFX (join, countdown ticks, reveal, correct/wrong, podium, and a kids-cheer burst on **Show Winner**) and phase animations. When a pick-answer question gives more points for speed, the projector first shows a ~5s question-only cue; phones show “Get ready…” and answers are blocked until that cue ends, then the countdown starts together on host and phones. Results are a column chart. The leaderboard is horizontal rank bars with the score, the last award (`+50`), and the player emoji. Confetti is disabled under `prefers-reduced-motion`. Hosts toggle **Sound on/off** on the projector (saved for the tab in `sessionStorage`). Phone plays answer and podium feedback only—no lobby loop. Sounds are CC0 sine-wave WAVs under `apps/web/public/aiyoquiz/`.

## Stack

- **D1** tables: `aiyo_quiz`, `aiyo_question`, `aiyo_live_session`, `aiyo_live_result`, `aiyo_live_score`
- **Durable Object** `AiyoQuizRoom` (one instance per join code) for lobby, questions, answers, word clouds, and the leaderboard over WebSockets
- **Hono** `/api/v1/aiyoquiz/*` for CRUD, session start, authenticated student join, and WebSocket upgrade

`aiyo_live_score` stores the final podium for live players. Join requires a student/`user` session with `aiyoquiz:join`; the display name comes from Better Auth `user.name` (same as `/api/v1/student/me`). `player_key` is still an ephemeral seat id, not a user id. Older signed-in sessions remain in `aiyo_live_result`.

## Question kinds

`kind` is optional on input and defaults to `mcq`, so existing JSON imports keep working.

- **mcq** — 2 to 4 options, one correct answer, and its own time limit (default 30 seconds), max points (default 100), and min points (default 50). After the timer (or host **Show results**), the projector shows a column chart and stays there so the teacher can explain. The host opens the rank-bar leaderboard with **Leaderboard** when ready. Then **Next**, or **Show Winner** after the last question.
- **word_cloud** — an idea board, not a scored question. The prompt stays on the projector. Each student can send up to 12 words (1–30 characters). Matching words grow, the cloud shuffles, and new words drift in. It does not change scores or open the leaderboard.

Wrong MCQ answers score `0`. With **Faster answers get more points** on, a correct answer slides from max at 0 seconds to min at the time limit. With the toggle off, a correct answer is max. Older quizzes pick up the defaults.

## Local testing

```bash
pnpm --filter @repo/api db:migrate:local
pnpm --filter @repo/api test
pnpm dev
```

1. Apply migrations and seed: `pnpm --filter @repo/api db:migrate:local && pnpm db:seed`
2. Sign in at `/login` with a seeded Better Auth account:
   - Host: `alokadevapriya7@gmail.com` (password `12345678`) or the local administrator configured by `ADMIN_EMAIL`
3. Open `/teacher/aiyoquiz`. It enters the AiyoQuiz studio. The teacher nav item AiyoQuiz opens that studio in a new tab.
4. Create a ready quiz with one multiple-choice item and one word cloud (manual editor or **Import from JSON**), then **Host live**.
5. On the lobby, **Copy link** and open that URL (`/aiyoquiz/join?code=XXXXXX`) in a second window (or signed-out browser). Sign in as a student, pick an emoji, and join. The lobby shows the student’s portal name. Ending the quiz and presenting again keeps the same code.

## JSON import shape

Paste one quiz, an array of quizzes, or `{ "quizzes": [ ... ] }`:

```json
{
  "title": "Grade 8 Science — Warm-up",
  "grade": 8,
  "subject": "Science",
  "status": "ready",
  "questions": [
    {
      "prompt": "What is H2O commonly called?",
      "options": ["Water", "Oxygen", "Salt", "Iron"],
      "correctIndex": 0
    },
    {
      "kind": "word_cloud",
      "prompt": "Name one thing plants need to make food."
    }
  ]
}
```

`subject` must be a value from the AiyoQuiz subject enum (school bands by grade, or adult subjects such as Digital Skills / Career Skills). Optional `learnerGroup` is `school` (default) or `adult`. `status` is `draft` or `ready` (default ready on import).

The studio library defaults to **All** audience with chip filters for School / Adult, then All grades / All subjects (server-side list filters). New school quizzes default to Grade 8.

WebSockets and Durable Objects require a Workers Paid plan in production. Local `wrangler dev` / Vitest Miniflare supports them for development.

Guest join is `POST /api/v1/aiyoquiz/join` and is rate-limited by IP. A room holds at most 80 players. The host WebSocket still requires a signed-in teacher.

Mobile clients can keep sending questions without `kind`; responses now include `kind` (`mcq` or `word_cloud`).
