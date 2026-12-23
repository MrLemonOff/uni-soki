import { NextResponse } from "next/server";
import { getAuth } from "@/backend/auth/currentUser.js";
import { imageAccess } from "@/backend/messages/messages.js";
import { IMAGE_TYPES } from "@/backend/social/shared.js";

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return new NextResponse("Unauthorized", { status: 401 });
  const { file } = await params;
  const buf = await imageAccess(auth.user, file);
  if (!buf) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(buf, {
    headers: {
      "Content-Type": IMAGE_TYPES[file.split(".").pop()],
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
