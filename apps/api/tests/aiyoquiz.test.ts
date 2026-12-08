import { describe, expect, it } from "vitest";
import {
  aiyoGuestJoinResponseSchema,
  aiyoJoinInfoResponseSchema,
  aiyoQuizListResponseSchema,
  aiyoQuizResponseSchema,
  aiyoLiveSessionResponseSchema,
} from "@repo/contracts";
import { bindings, mockEmail, origin, request, signUp } from "./helpers";

function quizBody(title = "Grade 8 Science warm-up") {
  return {
    title,
    grade: 8,
    subject: "Science",
    status: "ready",
    questions: [
      {
        prompt: "What is H2O?",
        options: ["Water", "Oxygen", "Salt", "Iron"],
        correctIndex: 0,
      },
      {
        prompt: "Which planet is closest to the Sun?",
        options: ["Earth", "Mercury", "Mars"],
        correctIndex: 1,
      },
      {
        prompt: "Plants make food using?",
        options: ["Photosynthesis", "Digestion"],
        correctIndex: 0,
        explanation: "Chlorophyll captures light.",
      },
    ],
  };
}

describe("AiyoQuiz bank and live session", () => {
  it("creates, lists, updates, and deletes own quizzes with ownership checks", async () => {
    const mailbox = mockEmail();
    const owner = await signUp(mailbox);
    const other = await signUp(mailbox);
    const headers = {
      authorization: `Bearer ${owner.token}`,
      origin: "http://localhost:5173",
      "content-type": "application/json",
    };

    const created = await request("/api/v1/aiyoquiz/quizzes", {
      method: "POST",
      headers,
      body: JSON.stringify(quizBody()),
    });
    expect(created.status, await created.clone().text()).toBe(201);
    const quiz = aiyoQuizResponseSchema.parse(await created.json()).data;
    expect(quiz.questionCount).toBe(3);
    expect(quiz.questions[0]?.kind).toBe("mcq");
    expect(quiz.questions[0]?.maxPoints).toBe(100);
    expect(quiz.questions[0]?.minPoints).toBe(50);
    expect(quiz.questions[0]?.timeLimitSeconds).toBe(30);
    expect(quiz.questions[0]?.fasterAnswers).toBe(true);
    expect(quiz.status).toBe("ready");

    const list = await request("/api/v1/aiyoquiz/quizzes", { headers });
    expect(list.status).toBe(200);
    expect(
      aiyoQuizListResponseSchema
        .parse(await list.json())
        .data.some((row) => row.id === quiz.id),
    ).toBe(true);

    const otherList = await request("/api/v1/aiyoquiz/quizzes", {
      headers: { authorization: `Bearer ${other.token}` },
    });
    expect(
      aiyoQuizListResponseSchema.parse(await otherList.json()).data,
    ).toHaveLength(0);

    const updated = await request(`/api/v1/aiyoquiz/quizzes/${quiz.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ title: "Updated warm-up" }),
    });
    expect(updated.status).toBe(200);
    expect(aiyoQuizResponseSchema.parse(await updated.json()).data.title).toBe(
      "Updated warm-up",
    );

    const deleted = await request(`/api/v1/aiyoquiz/quizzes/${quiz.id}`, {
      method: "DELETE",
      headers,
    });
    expect(deleted.status).toBe(204);
  });

  it("hosts a live lobby from a ready quiz", async () => {
    const mailbox = mockEmail();
    const host = await signUp(mailbox);
    const headers = {
      authorization: `Bearer ${host.token}`,
      origin: "http://localhost:5173",
      "content-type": "application/json",
    };
    const created = await request("/api/v1/aiyoquiz/quizzes", {
      method: "POST",
      headers,
      body: JSON.stringify(quizBody("Live host quiz")),
    });
    const quiz = aiyoQuizResponseSchema.parse(await created.json()).data;

    const session = await request("/api/v1/aiyoquiz/sessions", {
      method: "POST",
      headers,
      body: JSON.stringify({ quizId: quiz.id }),
    });
    expect(session.status, await session.clone().text()).toBe(201);
    const live = aiyoLiveSessionResponseSchema.parse(await session.json()).data;
    expect(live.joinCode).toBe(quiz.joinCode);
    expect(live.status).toBe("lobby");

    const sessionLookup = await request(
      `/api/v1/aiyoquiz/sessions/${live.id}`,
      { headers },
    );
    expect(sessionLookup.status, await sessionLookup.clone().text()).toBe(200);
    const reloaded = aiyoLiveSessionResponseSchema.parse(
      await sessionLookup.json(),
    ).data;
    expect(reloaded.id).toBe(live.id);
    expect(reloaded.joinCode).toBe(live.joinCode);
    expect(reloaded.quizTitle).toBe("Live host quiz");

    const outsider = await signUp(mockEmail());
    const hidden = await request(`/api/v1/aiyoquiz/sessions/${live.id}`, {
      headers: { authorization: `Bearer ${outsider.token}` },
    });
    expect(hidden.status).toBe(404);

    const rows = await bindings.DB.prepare(
      "SELECT join_code, status FROM aiyo_live_session WHERE id = ?",
    )
      .bind(live.id)
      .first<{ join_code: string; status: string }>();
    expect(rows?.join_code).toBe(live.joinCode);
    expect(rows?.status).toBe("lobby");

    const anonymous = await request("/api/v1/aiyoquiz/join", {
      method: "POST",
      headers: { "content-type": "application/json", origin },
      body: JSON.stringify({
        joinCode: live.joinCode,
        avatar: "🦊",
      }),
    });
    expect(anonymous.status).toBe(401);

    const student = await signUp(mockEmail());
    const joined = await request("/api/v1/aiyoquiz/join", {
      method: "POST",
      headers: {
        authorization: `Bearer ${student.token}`,
        "content-type": "application/json",
        origin,
      },
      body: JSON.stringify({
        joinCode: live.joinCode,
        avatar: "🦊",
        displayName: "Ignored Client Name",
      }),
    });
    expect(joined.status, await joined.clone().text()).toBe(201);
    const guest = aiyoGuestJoinResponseSchema.parse(await joined.json()).data;
    expect(guest.displayName).toBe("Test User");
    expect(guest.playerKey.length).toBeGreaterThan(8);

    const joinInfo = await request(`/api/v1/aiyoquiz/join/${live.joinCode}`);
    expect(joinInfo.status, await joinInfo.clone().text()).toBe(200);
    const infoData = aiyoJoinInfoResponseSchema.parse(
      await joinInfo.json(),
    ).data;
    expect(infoData.quizTitle).toBe("Live host quiz");
    expect(infoData.status).toBe("lobby");
    expect(infoData.playerCount).toBe(1);

    const hostList = await request("/api/v1/aiyoquiz/quizzes", { headers });
    expect(hostList.status).toBe(200);
    const liveQuizRow = aiyoQuizListResponseSchema
      .parse(await hostList.json())
      .data.find((row) => row.id === quiz.id);
    expect(liveQuizRow?.liveSession?.status).toBe("lobby");
    expect(liveQuizRow?.liveSession?.playerCount).toBe(1);

    const endRes = await request(`/api/v1/aiyoquiz/sessions/${live.id}/end`, {
      method: "POST",
      headers,
    });
    expect(endRes.status, await endRes.clone().text()).toBe(200);
    const endedList = await request("/api/v1/aiyoquiz/quizzes", { headers });
    const endedRow = aiyoQuizListResponseSchema
      .parse(await endedList.json())
      .data.find((row) => row.id === quiz.id);
    expect(endedRow?.liveSession).toBeNull();

    const hostDenied = await request(
      `/api/v1/aiyoquiz/live/${live.joinCode}?role=host`,
    );
    expect(hostDenied.status).toBe(401);

    const playerDenied = await request(
      `/api/v1/aiyoquiz/live/${live.joinCode}?role=player`,
      { headers: { upgrade: "websocket" } },
    );
    expect(playerDenied.status).toBe(401);

    await bindings.DB.prepare(
      "UPDATE aiyo_live_session SET status = 'ended', ended_at = ? WHERE id = ?",
    )
      .bind(new Date().toISOString(), live.id)
      .run();
    const again = await request("/api/v1/aiyoquiz/sessions", {
      method: "POST",
      headers,
      body: JSON.stringify({ quizId: quiz.id }),
    });
    expect(again.status, await again.clone().text()).toBe(201);
    const restarted = aiyoLiveSessionResponseSchema.parse(
      await again.json(),
    ).data;
    expect(restarted.joinCode).toBe(quiz.joinCode);
    expect(restarted.id).not.toBe(live.id);

    const toggledDraft = await request(`/api/v1/aiyoquiz/quizzes/${quiz.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status: "draft" }),
    });
    expect(toggledDraft.status).toBe(200);
    const draftDetail = aiyoQuizResponseSchema.parse(
      await toggledDraft.json(),
    ).data;
    expect(draftDetail.status).toBe("draft");
    expect(draftDetail.questions).toHaveLength(3);

    const toggledReady = await request(`/api/v1/aiyoquiz/quizzes/${quiz.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ status: "ready" }),
    });
    expect(toggledReady.status).toBe(200);
    expect(
      aiyoQuizResponseSchema.parse(await toggledReady.json()).data.status,
    ).toBe("ready");

    const deletedHosted = await request(`/api/v1/aiyoquiz/quizzes/${quiz.id}`, {
      method: "DELETE",
      headers,
    });
    expect(deletedHosted.status).toBe(204);
  });

  it("stores a word-cloud question without options", async () => {
    const mailbox = mockEmail();
    const host = await signUp(mailbox);
    const created = await request("/api/v1/aiyoquiz/quizzes", {
      method: "POST",
      headers: {
        authorization: `Bearer ${host.token}`,
        origin,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        title: "Word cloud warm-up",
        grade: 8,
        subject: "Science",
        status: "ready",
        questions: [
          {
            prompt: "What is H2O?",
            options: ["Water", "Salt"],
            correctIndex: 0,
          },
          { kind: "word_cloud", prompt: "Name one living thing" },
        ],
      }),
    });
    expect(created.status, await created.clone().text()).toBe(201);
    const quiz = aiyoQuizResponseSchema.parse(await created.json()).data;
    expect(quiz.questions[1]?.kind).toBe("word_cloud");
    expect(quiz.questions[1]?.options).toEqual([]);
  });
});
