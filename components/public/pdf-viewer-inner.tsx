"use client";

import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { Document, Page, pdfjs } from "react-pdf";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Expand,
  FileText,
  Loader2,
  Minimize2,
  RefreshCw,
  Scan,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.2;

const PDF_OPTIONS = {
  cMapUrl: "/pdfjs/cmaps/",
  cMapPacked: true,
  standardFontDataUrl: "/pdfjs/standard_fonts/",
  wasmUrl: "/pdfjs/wasm/",
} as const;

function IconButton({
  label,
  onClick,
  disabled,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg text-ink-600 transition-colors hover:bg-ink-900/5 hover:text-ink-950 disabled:cursor-not-allowed disabled:opacity-35",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function PdfViewerInner({
  src,
  title,
  downloadUrl,
}: {
  src: string;
  title: string;
  downloadUrl?: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [availableWidth, setAvailableWidth] = useState(640);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRendering, setIsRendering] = useState(true);

  const measure = useCallback(() => {
    const node = stageRef.current;
    if (!node) return;
    const width = node.clientWidth - 28;
    if (width > 0) setAvailableWidth(width);
  }, []);

  useEffect(() => {
    measure();
    const node = stageRef.current;
    if (!node) return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  useEffect(() => {
    const onChange = () => {
      const active = document.fullscreenElement === wrapperRef.current;
      setIsFullscreen(active);
      // Laisser le navigateur appliquer la nouvelle taille avant de mesurer.
      window.setTimeout(measure, 80);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [measure]);

  useEffect(() => {
    if (stageRef.current) stageRef.current.scrollTop = 0;
  }, [pageNumber]);

  const goToPage = useCallback(
    (next: number) => {
      setPageNumber((current) => {
        const target = Math.min(Math.max(next, 1), Math.max(numPages, 1));
        return target === current ? current : target;
      });
    },
    [numPages],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await wrapperRef.current?.requestFullscreen();
      }
    } catch {
      // Le plein écran peut être refusé par le navigateur (iOS notamment).
    }
  }, []);

  function onTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event: TouchEvent<HTMLDivElement>) {
    if (!touchStart.current || zoom > 1.05) {
      touchStart.current = null;
      return;
    }
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStart.current.x;
    const deltaY = touch.clientY - touchStart.current.y;
    touchStart.current = null;

    if (Math.abs(deltaX) < 55 || Math.abs(deltaY) > Math.abs(deltaX) * 0.8) return;
    if (deltaX < 0) goToPage(pageNumber + 1);
    else goToPage(pageNumber - 1);
  }

  const pageWidth = Math.max(260, Math.round(availableWidth * zoom));

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-50 shadow-card",
        isFullscreen && "h-full rounded-none border-0",
      )}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goToPage(pageNumber + 1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goToPage(pageNumber - 1);
        }
      }}
      tabIndex={0}
      aria-label={`Lecteur PDF — ${title}`}
    >
      {/* Barre d'outils */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-900/8 bg-cream-100/75 px-2.5 py-2 sm:px-3.5">
        <div className="flex items-center gap-1">
          <IconButton
            label="Page précédente"
            onClick={() => goToPage(pageNumber - 1)}
            disabled={pageNumber <= 1}
          >
            <ChevronLeft className="size-[18px]" strokeWidth={1.7} />
          </IconButton>
          <div
            className="flex min-w-[92px] items-center justify-center gap-1.5 text-[12px] font-medium text-ink-600"
            aria-live="polite"
          >
            <span className="text-ink-950">{pageNumber}</span>
            <span className="text-ink-400">/</span>
            <span className="text-ink-400">{numPages || "—"}</span>
          </div>
          <IconButton
            label="Page suivante"
            onClick={() => goToPage(pageNumber + 1)}
            disabled={!numPages || pageNumber >= numPages}
          >
            <ChevronRight className="size-[18px]" strokeWidth={1.7} />
          </IconButton>
        </div>

        <div className="flex items-center gap-0.5">
          <IconButton
            label="Réduire le zoom"
            onClick={() =>
              setZoom((current) => Math.max(MIN_ZOOM, +(current - ZOOM_STEP).toFixed(1)))
            }
            disabled={zoom <= MIN_ZOOM}
          >
            <ZoomOut className="size-[17px]" strokeWidth={1.7} />
          </IconButton>
          <span className="w-[46px] text-center text-[11px] font-semibold tabular-nums text-ink-500">
            {Math.round(zoom * 100)} %
          </span>
          <IconButton
            label="Agrandir le zoom"
            onClick={() =>
              setZoom((current) => Math.min(MAX_ZOOM, +(current + ZOOM_STEP).toFixed(1)))
            }
            disabled={zoom >= MAX_ZOOM}
          >
            <ZoomIn className="size-[17px]" strokeWidth={1.7} />
          </IconButton>
          <span className="mx-1 hidden h-5 w-px bg-ink-900/10 sm:block" />
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-[11px] font-medium text-ink-600 transition-colors hover:bg-ink-900/5 hover:text-ink-950 disabled:opacity-40 sm:flex"
            disabled={Math.abs(zoom - 1) < 0.01}
            title="Ajuster à la largeur"
          >
            <Scan className="size-3.5" strokeWidth={1.7} />
            Ajuster
          </button>
          <IconButton
            label={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? (
              <Minimize2 className="size-[17px]" strokeWidth={1.7} />
            ) : (
              <Expand className="size-[17px]" strokeWidth={1.7} />
            )}
          </IconButton>
        </div>
      </div>

      {/* Zone de lecture */}
      <div
        ref={stageRef}
        className={cn(
          "pdf-stage scrollbar-subtle relative overflow-auto bg-[#ebe6dc] p-3.5 sm:p-5",
          isFullscreen ? "flex-1" : "max-h-[78dvh]",
        )}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {failed ? (
          <div className="flex min-h-[46vh] flex-col items-center justify-center px-5 text-center">
            <span className="flex size-12 items-center justify-center rounded-full border border-bordeaux-700/15 bg-bordeaux-50 text-bordeaux-700">
              <AlertCircle className="size-5" strokeWidth={1.6} />
            </span>
            <p className="mt-4 font-display text-2xl text-ink-900">
              Le PDF n’a pas pu être chargé
            </p>
            <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-ink-500">
              Vérifiez votre connexion, puis réessayez. Si le problème persiste,
              le fichier n’est peut-être plus disponible.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setFailed(false);
                  setIsRendering(true);
                  setReloadKey((key) => key + 1);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-navy-800 px-4 text-[13px] font-medium text-cream-50 hover:bg-navy-900"
              >
                <RefreshCw className="size-4" strokeWidth={1.7} />
                Réessayer
              </button>
              <a
                href={downloadUrl || src}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink-900/15 bg-cream-50 px-4 text-[13px] font-medium text-ink-700 hover:border-gold-500/50"
              >
                <FileText className="size-4" strokeWidth={1.7} />
                Ouvrir le fichier
              </a>
            </div>
          </div>
        ) : (
          <Document
            key={`${src}-${reloadKey}`}
            file={src}
            options={PDF_OPTIONS}
            onLoadSuccess={({ numPages: total }) => {
              setNumPages(total);
              setPageNumber((current) => Math.min(current, total));
              setFailed(false);
              setIsRendering(true);
            }}
            onLoadError={() => {
              setFailed(true);
              setIsRendering(false);
            }}
            loading={
              <div className="flex min-h-[46vh] flex-col items-center justify-center gap-3 text-ink-500">
                <Loader2 className="size-6 animate-spin text-gold-600" strokeWidth={1.7} />
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Chargement des paroles…
                </p>
              </div>
            }
            error={null}
            noData={null}
          >
            <Page
              pageNumber={pageNumber}
              width={pageWidth}
              onRenderSuccess={() => setIsRendering(false)}
              onRenderError={() => setIsRendering(false)}
              loading={
                <div
                  className="mx-auto animate-pulse rounded-sm bg-cream-50/80 shadow-sm"
                  style={{ width: pageWidth, height: Math.round(pageWidth * 1.414) }}
                />
              }
              className="mx-auto overflow-hidden bg-white shadow-[0_10px_40px_-12px_rgba(8,13,24,0.35)]"
              renderAnnotationLayer
              renderTextLayer
            />
          </Document>
        )}

        {isRendering && !failed ? (
          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-center">
            <span className="mt-3 rounded-full bg-ink-950/70 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-cream-50 backdrop-blur">
              Rendu…
            </span>
          </div>
        ) : null}
      </div>

      {/* Pied du lecteur */}
      <div className="flex items-center justify-between gap-3 border-t border-ink-900/8 bg-cream-50 px-3.5 py-2.5">
        <p className="text-[10px] font-medium uppercase tracking-[0.13em] text-ink-400">
          <span className="hidden sm:inline">Glissez ou utilisez ← →</span>
          <span className="sm:hidden">Glissez pour tourner la page</span>
        </p>
        <div className="flex items-center gap-3">
          {downloadUrl ? (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[10px] font-semibold uppercase tracking-[0.13em] text-ink-500 underline decoration-ink-900/20 underline-offset-4 transition-colors hover:text-navy-800"
            >
              Ouvrir à part
            </a>
          ) : null}
          <span className="hidden items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.13em] text-ink-400 sm:flex">
            <FileText className="size-3.5" strokeWidth={1.6} />
            Paroles en PDF
          </span>
        </div>
      </div>
    </div>
  );
}
