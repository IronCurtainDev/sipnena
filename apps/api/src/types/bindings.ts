export type RateLimiter = {
  limit(input: { key: string }): Promise<{ success: boolean }>;
};

/** Minimal Workers AI binding used for course day-pack import. */
export type WorkersAi = {
  run(model: string, inputs: Record<string, unknown>): Promise<unknown>;
};

export type Bindings = {
  DB: D1Database;
  FILES: R2Bucket;
  AI?: WorkersAi;
  // Typed at call sites via AiyoQuizRoom RPC methods (initialize).
  AIYO_QUIZ_ROOM?: DurableObjectNamespace;
  AUTH_RATE_LIMITER?: RateLimiter;
  EMAIL_RATE_LIMITER?: RateLimiter;
  UPLOAD_RATE_LIMITER?: RateLimiter;
  AIYO_RATE_LIMITER?: RateLimiter;
  COURSE_AI_RATE_LIMITER?: RateLimiter;
  CF_VERSION_METADATA?: WorkerVersionMetadata;
  ENVIRONMENT?: "development" | "staging" | "production";
  API_KEY?: string;
  /** Comma-separated accepted keys, so a key can be rotated with an overlap. */
  API_KEYS?: string;
  MIN_MOBILE_VERSION?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSWORD?: string;
  BETTER_AUTH_URL?: string;
  BETTER_AUTH_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GOOGLE_MOBILE_CLIENT_IDS?: string;
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
  EMAIL_MODE?: "preview" | "resend";
  ENABLE_ORGANIZATIONS?: "true" | "false";
  /** When "false", public config reports lmsEnabled=false (landing-only). */
  LMS_ENABLED?: "true" | "false";
  TURNSTILE_SECRET_KEY?: string;
};
