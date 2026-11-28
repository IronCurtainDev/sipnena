import { z } from "zod";
import { paginationMetaSchema } from "../common/pagination";
import {
  aiyoLiveResultSchema,
  aiyoLiveSessionSchema,
  aiyoQuizDetailSchema,
  aiyoQuizSchema,
} from "./schemas";

export const aiyoQuizResponseSchema = z
  .object({ data: aiyoQuizDetailSchema })
  .meta({ id: "AiyoQuizResponse" });

export const aiyoQuizListResponseSchema = z
  .object({
    data: z.array(aiyoQuizSchema),
    meta: paginationMetaSchema,
  })
  .meta({ id: "AiyoQuizListResponse" });

export const aiyoLiveSessionResponseSchema = z
  .object({ data: aiyoLiveSessionSchema })
  .meta({ id: "AiyoLiveSessionResponse" });

export const aiyoGuestJoinResponseSchema = z
  .object({
    data: z.object({
      joinCode: z.string().length(6),
      quizTitle: z.string().min(1),
      displayName: z.string().min(1).max(24),
      playerKey: z.string().min(1),
    }),
  })
  .meta({ id: "AiyoGuestJoinResponse" });

export const aiyoLiveResultsResponseSchema = z
  .object({
    data: z.object({
      session: aiyoLiveSessionSchema,
      results: z.array(aiyoLiveResultSchema),
    }),
  })
  .meta({ id: "AiyoLiveResultsResponse" });
