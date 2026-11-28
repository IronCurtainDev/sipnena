import { app } from "./app";
import { AiyoQuizRoom } from "./durable-objects/aiyo-quiz-room";
import { runMaintenance } from "./maintenance";
import type { Bindings } from "./types/bindings";

export { AiyoQuizRoom };

export default {
  fetch: app.fetch,
  scheduled(_controller, env, ctx) {
    ctx.waitUntil(runMaintenance(env));
  },
} satisfies ExportedHandler<Bindings>;
