"use client";

import dynamic from "next/dynamic";

const PdfViewerInner = dynamic(
  () => import("./pdf-viewer-inner").then((mod) => mod.PdfViewerInner),
  {
    ssr: false,
    loading: () => (
      <div className="overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card">
        <div className="flex h-14 items-center justify-between border-b border-ink-900/8 bg-cream-100/70 px-4">
          <div className="h-7 w-40 animate-pulse rounded-lg bg-cream-300/60" />
          <div className="h-7 w-52 animate-pulse rounded-lg bg-cream-300/50" />
        </div>
        <div className="flex min-h-[55vh] items-center justify-center bg-ink-900/5 p-4">
          <div className="flex flex-col items-center gap-4 text-ink-500">
            <span className="size-8 animate-spin rounded-full border-2 border-gold-500/30 border-t-gold-600" />
            <p className="text-[12px] font-medium uppercase tracking-[0.16em]">
              Préparation du lecteur…
            </p>
          </div>
        </div>
      </div>
    ),
  },
);

export function PdfViewer({
  src,
  title,
  downloadUrl,
}: {
  src: string;
  title: string;
  downloadUrl?: string;
}) {
  return <PdfViewerInner src={src} title={title} downloadUrl={downloadUrl} />;
}
