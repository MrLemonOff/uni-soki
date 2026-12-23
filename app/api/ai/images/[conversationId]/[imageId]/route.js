import { NextResponse } from "next/server";
import { getAuth } from "@/backend/auth/currentUser.js";
import { imageForOwner } from "@/backend/ai/store.js";

export async function GET(_request, { params }) {
  const auth = await getAuth();
  if (!auth) return new NextResponse("Unauthorized", { status: 401 });
  const { conversationId, imageId } = await params;
  const found = await imageForOwner(auth.user.id, conversationId, imageId);
  if (!found) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(found.buf, {
    headers: {
      "Content-Type": found.mediaType,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
