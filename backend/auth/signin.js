import { createSession } from "./sessions.js";
import { setPrefCookies, setSessionCookie } from "./currentUser.js";
import { publicUser } from "./users.js";

export async function startSession(user, request) {
  const { token, expiresAt } = await createSession(user.id, { userAgent: request.headers.get("user-agent") });
  await setSessionCookie(token, expiresAt);
  const pub = publicUser(user);
  await setPrefCookies(pub.prefs);
  return pub;
}
