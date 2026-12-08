import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const COOKIE_NAME = "chansons_consultees";
const COOKIE_MAX_AGE = 60 * 60 * 12;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  if (!isSupabaseConfigured) {
    return new NextResponse(null, { status: 204 });
  }

  const seen = (request.cookies.get(COOKIE_NAME)?.value ?? "")
    .split(".")
    .filter(Boolean);

  if (seen.includes(id)) {
    return new NextResponse(null, { status: 204 });
  }

  const supabase = createPublicClient();
  const { error } = await supabase.rpc("increment_song_views", {
    p_song_id: id,
  });

  if (error) {
    console.error("[views] incrément impossible :", error.message);
    return NextResponse.json(
      { error: "Le compteur n’a pas pu être mis à jour." },
      { status: 500 },
    );
  }

  const nextSeen = [...seen, id].slice(-15).join(".");
  const response = new NextResponse(null, { status: 204 });
  response.cookies.set(COOKIE_NAME, nextSeen, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
  return response;
}
