import {
  aiyoGuestJoinResponseSchema,
  aiyoJoinInfoResponseSchema,
  aiyoLiveResultsResponseSchema,
  aiyoLiveSessionResponseSchema,
  aiyoQuizListResponseSchema,
  aiyoQuizResponseSchema,
  aiyoQuizSessionsResponseSchema,
  aiyoSessionReportResponseSchema,
  type CreateAiyoQuizRequest,
  type JoinAiyoQuizRequest,
  type AiyoLearnerGroup,
  type UpdateAiyoQuizRequest,
} from "@repo/contracts";
import { apiClient } from "@/lib/api/client";
import type { AiyoSubject } from "./types";

async function readError(response: Response) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    return body.error?.message ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function listAiyoQuizzes(
  query: {
    grade?: string;
    learnerGroup?: AiyoLearnerGroup;
    subject?: AiyoSubject;
    cursor?: string;
  } = {},
) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes.$get({ query });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoQuizListResponseSchema.parse(await response.json());
}

export async function getAiyoQuiz(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes[":id"].$get({
    param: { id },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoQuizResponseSchema.parse(await response.json()).data;
}

export async function createAiyoQuiz(body: CreateAiyoQuizRequest) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes.$post({
    json: body,
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoQuizResponseSchema.parse(await response.json()).data;
}

export async function updateAiyoQuiz(id: string, body: UpdateAiyoQuizRequest) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes[":id"].$patch({
    param: { id },
    json: body,
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoQuizResponseSchema.parse(await response.json()).data;
}

export async function deleteAiyoQuiz(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes[":id"].$delete({
    param: { id },
  });
  if (!response.ok) throw new Error(await readError(response));
}

export async function startAiyoSession(quizId: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions.$post({
    json: { quizId },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoLiveSessionResponseSchema.parse(await response.json()).data;
}

export async function endAiyoSession(sessionId: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions[":id"].end.$post({
    param: { id: sessionId },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoLiveSessionResponseSchema.parse(await response.json()).data;
}

export async function getAiyoJoinInfo(joinCode: string) {
  const response = await apiClient.api.v1.aiyoquiz.join[":joinCode"].$get({
    param: { joinCode },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoJoinInfoResponseSchema.parse(await response.json()).data;
}

export async function joinAiyoQuiz(body: JoinAiyoQuizRequest) {
  const response = await apiClient.api.v1.aiyoquiz.join.$post({ json: body });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoGuestJoinResponseSchema.parse(await response.json()).data;
}

export async function getAiyoSession(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions[":id"].$get({
    param: { id },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoLiveSessionResponseSchema.parse(await response.json()).data;
}

export async function getAiyoSessionByCode(joinCode: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions.code[
    ":joinCode"
  ].$get({ param: { joinCode } });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoLiveSessionResponseSchema.parse(await response.json()).data;
}

export async function getAiyoSessionResults(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions[":id"].results.$get(
    {
      param: { id },
    },
  );
  if (!response.ok) throw new Error(await readError(response));
  return aiyoLiveResultsResponseSchema.parse(await response.json()).data;
}

export async function listAiyoQuizSessions(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.quizzes[":id"].sessions.$get(
    { param: { id } },
  );
  if (!response.ok) throw new Error(await readError(response));
  return aiyoQuizSessionsResponseSchema.parse(await response.json()).data;
}

export async function getAiyoSessionReport(id: string) {
  const response = await apiClient.api.v1.aiyoquiz.sessions[":id"].report.$get({
    param: { id },
  });
  if (!response.ok) throw new Error(await readError(response));
  return aiyoSessionReportResponseSchema.parse(await response.json()).data;
}
