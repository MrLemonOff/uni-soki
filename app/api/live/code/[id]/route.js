import { fail, json, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { codeAction, codeState } from "@/backend/live/code.js";

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const state = await codeState(auth.user, (await params).id);
  return state ? json({ ok: true, session: state }) : fail(404, { code: "notFound" });
}

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const result = await codeAction(auth.user, (await params).id, await readBody(request));
  return result.error ? fail(result.status, { code: result.error }) : json(result);
}
