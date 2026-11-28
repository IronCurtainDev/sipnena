# AiyoQuiz (live classroom quizzes)

Standalone live quizzes for Grades 6–11. Not connected to Exam Prep or course quizzes.

Teachers open **AiyoQuiz** from the teacher menu. It opens `/aiyoquiz/studio` in a new tab. The library and the editor share the white-and-magenta AiyoSlide shell. Each quiz has one join code, shown on its card, and that code does not change when the teacher presents again. Editing one quiz is a full-viewport shell: left thumbnails (**New slide** → Quiz: Pick Answer or Word cloud, plus a leaderboard thumb after each pick-answer slide), a white slide in the center, and a Content panel for the prompt, options, max/min points, faster-answers toggle, and time limit. **Present** saves the quiz as ready and opens the projector. If the title is empty it becomes “Untitled quiz”. If no question is complete, Present stays on the editor and says so. **Host live** from the library opens that same projector and the same join code. The join strip shows `/aiyoquiz/join?code=XXXXXX`, a QR code, and the AiyoSlide mark. Students open that link (the code field is hidden when `?code=` is present), pick an emoji avatar, and receive a generated name such as “Bright Panda”. They wait on “Get ready to play!”. They do not need a SipNena account. Language stays Sinhala, Tamil, or English from the saved preference.

The live show uses short classroom SFX (join, countdown ticks, reveal, correct/wrong, podium) and phase animations. When a pick-answer question gives more points for speed, the projector first shows that cue, then a circular countdown and “Look at your device!” Answer choices stay on the phones. Results are a column chart. The leaderboard is horizontal rank bars with the score, the last award (`+50`), and the player emoji. Confetti is disabled under `prefers-reduced-motion`. Hosts toggle **Sound on/off** on the projector (saved for the tab in `sessionStorage`). Phone plays answer and podium feedback only—no lobby loop. Sounds are CC0 sine-wave WAVs under `apps/web/public/aiyoquiz/`.

## Stack

- **D1** tables: `aiyo_quiz`, `aiyo_question`, `aiyo_live_session`, `aiyo_live_result`, `aiyo_live_score`
- **Durable Object** `AiyoQuizRoom` (one instance per join code) for lobby, questions, answers, word clouds, and the leaderboard over WebSockets
- **Hono** `/api/v1/aiyoquiz/*` for CRUD, session start, guest join, and WebSocket upgrade

`aiyo_live_score` stores the final podium for guest players. `player_key` is not a user id. Older signed-in sessions remain in `aiyo_live_result`.

## Question kinds

`kind` is optional on input and defaults to `mcq`, so existing JSON imports keep working.

- **mcq** — 2 to 4 options, one correct answer, and its own time limit (default 30 seconds), max points (default 100), and min points (default 50). After the timer (or host **Show results**), the projector shows a column chart. About **4 seconds** later the room auto-opens the rank-bar leaderboard (host **Leaderboard** still shows it early). Then **Next**, or **Show Winner** after the last question.
- **word_cloud** — an idea board, not a scored question. The prompt stays on the projector. Each student can send up to 12 words (1–30 characters). Matching words grow, the cloud shuffles, and new words drift in. It does not change scores or open the leaderboard.

Wrong MCQ answers score `0`. With **Faster answers get more points** on, a correct answer slides from max at 0 seconds to min at the time limit. With the toggle off, a correct answer is max. Older quizzes pick up the defaults.

## Local testing

```bash
pnpm --filter @repo/api db:migrate:local
pnpm --filter @repo/api test
pnpm dev
```

1. Apply migrations and seed: `pnpm --filter @repo/api db:migrate:local && pnpm db:seed`
2. Sign in at `/login` with a seeded Better Auth account (password `Password1234!`):
   - Host: `teacher@example.com` (or `admin@example.com`)
3. Open `/teacher/aiyoquiz`. It enters the AiyoQuiz studio. The teacher nav item AiyoQuiz opens that studio in a new tab.
4. Create a ready quiz with one multiple-choice item and one word cloud (manual editor or **Import from JSON**), then **Host live**.
5. On the lobby, **Copy link** and open that URL (`/aiyoquiz/join?code=XXXXXX`) in a second window. Pick an emoji and join. The server assigns the name. Ending the quiz and presenting again keeps the same code. No student sign-in.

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

`subject` must be one of: Science, Mathematics, English, History, Geography, ICT, Buddhism, Other. `status` is `draft` or `ready` (default ready on import).

WebSockets and Durable Objects require a Workers Paid plan in production. Local `wrangler dev` / Vitest Miniflare supports them for development.

Guest join is `POST /api/v1/aiyoquiz/join` and is rate-limited by IP. A room holds at most 80 players. The host WebSocket still requires a signed-in teacher.

Mobile clients can keep sending questions without `kind`; responses now include `kind` (`mcq` or `word_cloud`).
