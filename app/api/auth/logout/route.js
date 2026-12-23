import { NextResponse } from "next/server";
import { deleteSession } from "@/backend/auth/sessions.js";
import { clearSessionCookie, readSessionToken } from "@/backend/auth/currentUser.js";

export async function POST() {
  await deleteSession(await readSessionToken());
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
