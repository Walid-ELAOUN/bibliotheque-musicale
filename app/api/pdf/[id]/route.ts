import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const MAX_PROXIED_BYTES = 4_000_000; // limite de réponse des fonctions Vercel

function asciiFilename(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\x20-\x7e]/g, "")
      .replace(/["\\]/g, "")
      .slice(0, 150) || "paroles.pdf"
  );
}

function contentDisposition(filename: string): string {
  const ascii = asciiFilename(filename).replace(/[\r\n]/g, "");
  const encoded = encodeURIComponent(filename);
  return `inline; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

function baseHeaders(filename: string, length?: number) {
  const headers = new Headers({
    "Content-Type": "application/pdf",
    "Content-Disposition": contentDisposition(filename),
    "Cache-Control": "public, max-age=1800, s-maxage=86400, stale-while-revalidate=604800",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  });
  if (typeof length === "number") {
    headers.set("Content-Length", String(length));
  }
  return headers;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!UUID_RE.test(id) || !isSupabaseConfigured) {
    return new NextResponse("PDF introuvable.", { status: 404 });
  }

  const supabase = createPublicClient();
  const { data: song, error } = await supabase
    .from("songs")
    .select("id, slug, pdf_path, pdf_original_name")
    .eq("id", id)
    .maybeSingle();

  if (error || !song?.pdf_path) {
    return new NextResponse("PDF introuvable.", { status: 404 });
  }

  const path = String(song.pdf_path);
  if (path.includes("..") || path.startsWith("/")) {
    return new NextResponse("Chemin de fichier invalide.", { status: 400 });
  }

  const filename =
    (song.pdf_original_name as string | null) || `${String(song.slug)}.pdf`;

  const { data: publicUrlData } = supabase.storage
    .from("song-pdfs")
    .getPublicUrl(path);
  const publicUrl = publicUrlData.publicUrl;

  // Les gros fichiers dépassent la limite de réponse des fonctions Vercel :
  // on redirige vers l'URL publique Supabase (PDF.js la charge en mémoire et
  // l'affiche toujours dans le lecteur intégré, sans téléchargement).
  try {
    const head = await fetch(publicUrl, { method: "HEAD", cache: "no-store" });
    const size = Number(head.headers.get("content-length") ?? 0);
    if (Number.isFinite(size) && size > MAX_PROXIED_BYTES) {
      return NextResponse.redirect(publicUrl, 307);
    }
  } catch {
    // En cas d'échec du HEAD, on tente le proxy normal.
  }

  const { data: blob, error: downloadError } = await supabase.storage
    .from("song-pdfs")
    .download(path);

  if (downloadError || !blob) {
    console.error("[pdf] téléchargement impossible :", downloadError?.message);
    return new NextResponse("PDF indisponible.", { status: 404 });
  }

  const buffer = new Uint8Array(await blob.arrayBuffer());
  const total = buffer.byteLength;
  const range = request.headers.get("range");

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      let start = match[1] ? Number(match[1]) : 0;
      let end = match[2] ? Number(match[2]) : total - 1;

      if (!match[1] && match[2]) {
        start = Math.max(0, total - Number(match[2]));
        end = total - 1;
      }

      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start >= 0 &&
        end >= start &&
        start < total
      ) {
        end = Math.min(end, total - 1);
        const chunk = buffer.slice(start, end + 1);
        const headers = baseHeaders(filename, chunk.byteLength);
        headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
        headers.set("Content-Length", String(chunk.byteLength));
        return new NextResponse(chunk, { status: 206, headers });
      }

      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${total}` },
      });
    }
  }

  return new NextResponse(buffer, {
    status: 200,
    headers: baseHeaders(filename, total),
  });
}

export async function HEAD(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const response = await GET(request, context);
  return new NextResponse(null, {
    status: response.status,
    headers: response.headers,
  });
}
