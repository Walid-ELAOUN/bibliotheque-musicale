"use client";

import QRCode from "qrcode";
import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Loader2,
  Printer,
  QrCode,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { buildQrAssets, downloadDataUrl } from "@/lib/qr-poster";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function slugForFile(value: string): string {
  return (
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "club"
  );
}

export function QrStudio({
  siteUrl,
  clubName,
  tagline,
}: {
  siteUrl: string;
  clubName: string;
  tagline: string;
}) {
  const [qr, setQr] = useState<string | null>(null);
  const [poster, setPoster] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const effectiveUrl = useMemo(() => {
    if (typeof window === "undefined") return siteUrl;
    const isLocal = /localhost|127\.0\.0\.1/.test(siteUrl);
    if (isLocal && !/localhost|127\.0\.0\.1/.test(window.location.origin)) {
      return window.location.origin.replace(/\/+$/, "");
    }
    return siteUrl.replace(/\/+$/, "");
  }, [siteUrl]);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    setQr(null);
    setPoster(null);

    buildQrAssets({ url: effectiveUrl, clubName, tagline })
      .then((assets) => {
        if (cancelled) return;
        setQr(assets.qrDataUrl);
        setPoster(assets.posterDataUrl);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError(
          caught instanceof Error
            ? caught.message
            : "Le QR Code n’a pas pu être généré.",
        );
      });

    return () => {
      cancelled = true;
    };
  }, [effectiveUrl, clubName, tagline]);

  async function downloadQrHighRes() {
    try {
      const dataUrl = await QRCode.toDataURL(effectiveUrl, {
        width: 2048,
        margin: 2,
        errorCorrectionLevel: "H",
        color: { dark: "#0a1424", light: "#ffffff" },
      });
      downloadDataUrl(dataUrl, `qr-code-${slugForFile(clubName)}-2048px.png`);
      toast.success("QR Code téléchargé en haute résolution.");
    } catch {
      toast.error("Impossible de générer le QR Code.");
    }
  }

  function downloadPoster() {
    if (!poster) return;
    downloadDataUrl(
      poster,
      `affiche-qr-${slugForFile(clubName)}-a4-300dpi.png`,
    );
    toast.success("Affiche A4 téléchargée (300 dpi).");
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(effectiveUrl);
      setCopied(true);
      toast.success("Adresse copiée.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copie impossible sur cet appareil.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,440px)_1fr] lg:items-start lg:gap-12">
      <div className="print-sheet mx-auto w-full max-w-[440px] overflow-hidden rounded-[1.25rem] border border-ink-900/10 bg-cream-50 shadow-soft">
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt={`Affiche QR Code du ${clubName}`}
            width={2480}
            height={3508}
            className="block h-auto w-full"
          />
        ) : (
          <div
            className={cn(
              "flex aspect-[210/297] flex-col items-center justify-center gap-4 bg-cream-100 px-8 text-center",
              error && "text-bordeaux-800",
            )}
          >
            {error ? (
              <>
                <TriangleAlert className="size-8" strokeWidth={1.5} />
                <p className="text-sm font-medium">{error}</p>
                <p className="text-xs text-ink-500">
                  Vérifiez l’adresse du site dans les paramètres.
                </p>
              </>
            ) : (
              <>
                <Loader2 className="size-8 animate-spin text-gold-600" strokeWidth={1.6} />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-500">
                  Création de l’affiche…
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="no-print">
        <p className="eyebrow">Partage</p>
        <h2 className="mt-2 font-display text-3xl text-ink-950">
          Le QR Code du club
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-500">
          Ce QR Code pointe toujours vers la page d’accueil de la bibliothèque.
          Il reste valable lorsque vous ajoutez de nouveaux artistes ou de
          nouvelles chansons.
        </p>

        <div className="mt-6 rounded-xl border border-ink-900/10 bg-cream-50 px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-400">
            Adresse encodée
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="min-w-0 flex-1 truncate text-[13px] text-ink-800">
              {effectiveUrl}
            </code>
            <button
              type="button"
              onClick={copyUrl}
              className="flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-950"
              aria-label="Copier l’adresse"
            >
              {copied ? (
                <Check className="size-4 text-emerald-700" />
              ) : (
                <Copy className="size-4" />
              )}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button
            type="button"
            onClick={downloadPoster}
            disabled={!poster}
            className={buttonClasses("primary", "md")}
          >
            <Download className="size-4" strokeWidth={1.7} />
            Télécharger l’affiche A4
          </button>
          <button
            type="button"
            onClick={downloadQrHighRes}
            className={buttonClasses("secondary", "md")}
          >
            <QrCode className="size-4" strokeWidth={1.7} />
            QR Code PNG 2048 px
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!poster}
            className={buttonClasses("ghost", "md", "border border-ink-900/12")}
          >
            <Printer className="size-4" strokeWidth={1.7} />
            Imprimer
          </button>
        </div>

        <div className="mt-8 space-y-4 border-t border-ink-900/8 pt-6">
          <div>
            <h3 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-700">
              Conseils d’impression
            </h3>
            <ul className="mt-2 space-y-1.5 text-[13px] leading-relaxed text-ink-500">
              <li>• Format A4, sans marges supplémentaires.</li>
              <li>• Testez le scan depuis un téléphone avant impression.</li>
              <li>• Évitez le plastique brillant qui crée des reflets.</li>
            </ul>
          </div>
          <p className="text-[11px] leading-relaxed text-ink-400">
            L’adresse utilisée pour le QR Code peut être modifiée dans les
            paramètres du club. Si aucune adresse n’est définie, celle du site
            en cours est utilisée.
          </p>
        </div>
      </div>
    </div>
  );
}
