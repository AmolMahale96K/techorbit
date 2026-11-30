import { NextResponse } from "next/server";
import { destroySession, originIsAllowed } from "@/lib/security";

export async function POST(request: Request) {
  if (!originIsAllowed(request)) return NextResponse.json({ error: "Request origin was not allowed." }, { status: 403 });
  await destroySession();
  return NextResponse.json({ ok: true });
}
