import { json, fail, readBody, unauthorized } from "@/backend/http.js";
import { getAuth } from "@/backend/auth/currentUser.js";
import { olderMessages, sendMessage } from "@/backend/messages/messages.js";

async function readForm(request) {
  const form = await request.formData().catch(() => null);
  if (!form) return {};
  const blob = form.get("file");
  const field = (key) => (typeof form.get(key) === "string" ? form.get(key) : "");
  const body = { body: field("body"), replyTo: field("replyTo"), clientId: field("clientId") };
  if (blob && typeof blob === "object" && typeof blob.arrayBuffer === "function") {
    body.upload = { kind: field("kind") === "voice" ? "voice" : "file", name: blob.name, bytes: Buffer.from(await blob.arrayBuffer()), duration: Number(field("duration")), peaks: field("peaks") };
  }
  return body;
}

export async function GET(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const data = await olderMessages(auth.user, id, new URL(request.url).searchParams.get("before"));
  if (!data) return fail(404, { messages: "notFound" });
  return json({ ok: true, ...data });
}

export async function POST(request, { params }) {
  const auth = await getAuth();
  if (!auth) return unauthorized();
  const { id } = await params;
  const body = (request.headers.get("content-type") ?? "").startsWith("multipart/form-data") ? await readForm(request) : await readBody(request);
  const result = await sendMessage(auth.user, id, body);
  if (result.error) return fail(result.status ?? 400, { messages: result.error });
  return json(result);
}
