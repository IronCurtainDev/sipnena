import { permissionsFor } from "../../auth/access-control";
import { AppError } from "../../lib/errors";
import { sessionRole } from "../../middleware/auth.middleware";
import { createRouter } from "../../openapi/router";
import { findSessionByJoinCode } from "./aiyoquiz.queries";

const router = createRouter();

export const aiyoquizLiveRoutes = router.get("/live/:joinCode", async (c) => {
  if (c.req.header("Upgrade")?.toLowerCase() !== "websocket") {
    throw new AppError("VALIDATION_ERROR", "WebSocket upgrade required", 400);
  }
  const joinCode = c.req.param("joinCode").trim().toUpperCase();
  if (!/^[A-Z0-9]{6}$/.test(joinCode)) {
    throw new AppError("VALIDATION_ERROR", "Invalid join code", 400);
  }
  if (!c.env.AIYO_QUIZ_ROOM) {
    throw new AppError(
      "CONFIGURATION_INVALID",
      "Live quiz rooms are not configured",
      503,
    );
  }

  const headers = new Headers(c.req.raw.headers);
  if (c.req.query("role") === "host") {
    const session = c.get("session");
    if (!session)
      throw new AppError("UNAUTHORIZED", "Sign in to continue", 401);
    const perms = await permissionsFor(c.env, sessionRole(session));
    if (!perms.includes("aiyoquiz:host")) {
      throw new AppError(
        "FORBIDDEN",
        "You do not have permission to do this",
        403,
      );
    }
    const row = await findSessionByJoinCode(c.env.DB, joinCode);
    if (row.session.hostUserId !== session.user.id) {
      throw new AppError(
        "FORBIDDEN",
        "You do not have permission to do this",
        403,
      );
    }
    headers.set("X-Aiyo-User-Id", session.user.id);
    headers.set("X-Aiyo-Role", "host");
  } else {
    const playerKey = c.req.query("playerKey")?.trim() ?? "";
    if (!playerKey) {
      throw new AppError(
        "UNAUTHORIZED",
        "Join with your display name first",
        401,
      );
    }
    headers.set("X-Aiyo-Player-Key", playerKey);
    headers.set("X-Aiyo-Role", "player");
  }

  return c.env.AIYO_QUIZ_ROOM.getByName(joinCode).fetch(
    new Request(c.req.url, { headers, method: c.req.method }),
  );
});
