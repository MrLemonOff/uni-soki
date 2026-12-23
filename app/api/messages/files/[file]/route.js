import { NextResponse } from "next/server";
import { getAuth } from "@/backend/auth/currentUser.js";
import { attachmentAccess } from "@/backend/messages/messages.js";

const ascii = (name) => name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return new NextResponse("Unauthorized", { status: 401 });
  const { file } = await params;
  const found = await attachmentAccess(auth.user, file);
  if (!found) return new NextResponse("Not found", { status: 404 });
  const voice = found.kind === "voice";
  return new NextResponse(found.buf, {
    headers: {
      "Content-Type": found.type,
      "Content-Disposition": voice ? "inline" : `attachment; filename="${ascii(found.name)}"; filename*=UTF-8''${encodeURIComponent(found.name)}`,
      "Content-Length": String(found.buf.length),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'",
    },
  });
}
