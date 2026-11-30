import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/security";
import { hasNoteAccess } from "@/lib/notes";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const user = await getCurrentUser();
  const note = getDb().prepare("SELECT id, status, access_type FROM notes WHERE id = ?").get(id) as { id: string; status: string; access_type: string } | undefined;
  if (!note) return NextResponse.json({ error: "Note not found." }, { status: 404 });
  return NextResponse.json({
    entitled: hasNoteAccess(user?.id || null, note.id, note.access_type, note.status, user?.role),
    viewerName: user?.name || "TechOrbit reader",
    isSignedIn: Boolean(user),
  });
}
