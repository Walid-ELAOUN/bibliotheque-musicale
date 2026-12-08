"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  QrCode,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { updateSettingsAction } from "@/app/admin/actions/settings";
import { UploadProgress } from "@/components/admin/upload-progress";
import { Button } from "@/components/ui/button";
import { HelpText, Input, Label, Textarea } from "@/components/ui/field";
import { ARTIST_IMAGES_BUCKET } from "@/lib/constants";
import { formatBytes, validateImageFile } from "@/lib/files";
import type { Settings } from "@/lib/types";
import { uploadAdminFile } from "@/lib/upload-client";

export function SettingsForm({ settings }: { settings: Settings }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [clubName, setClubName] = useState(settings.club_name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [siteDescription, setSiteDescription] = useState(
    settings.site_description ?? "",
  );
  const [publicUrl, setPublicUrl] = useState(settings.public_url ?? "");

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const logoPreview =
    objectUrl ?? (removeLogo ? null : settings.logo_url ?? null);

  function chooseLogo(selected: File | null) {
    if (!selected) return;
    const validationError = validateImageFile(selected);
    if (validationError) {
      toast.error(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setLogoFile(selected);
    setObjectUrl(URL.createObjectURL(selected));
    setRemoveLogo(false);
  }

  function clearLogo() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setLogoFile(null);
    setObjectUrl(null);
    setRemoveLogo(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!clubName.trim()) {
      toast.error("Le nom du club est obligatoire.");
      return;
    }
    if (!tagline.trim()) {
      toast.error("Le sous-titre est obligatoire.");
      return;
    }
    const url = publicUrl.trim();
    if (url && !/^https?:\/\/[^\s]+$/i.test(url)) {
      toast.error("L’adresse du site doit commencer par http:// ou https://.");
      return;
    }

    setBusy(true);
    setProgress(0);

    try {
      let logoUrl = removeLogo ? null : (settings.logo_url ?? null);

      if (logoFile) {
        const uploaded = await uploadAdminFile({
          bucket: ARTIST_IMAGES_BUCKET,
          file: logoFile,
          folder: "branding",
          onProgress: setProgress,
        });
        logoUrl = uploaded.publicUrl;
      }

      const result = await updateSettingsAction({
        club_name: clubName.trim(),
        tagline: tagline.trim(),
        site_description: siteDescription.trim() || null,
        public_url: url || null,
        logo_url: logoUrl,
        remove_logo: removeLogo && !logoFile,
      });

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      if (result.warning) toast.warning(result.warning);

      toast.success("Paramètres du club enregistrés.");
      setLogoFile(null);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setObjectUrl(null);
      setRemoveLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "L’enregistrement a échoué. Veuillez réessayer.",
      );
    } finally {
      setBusy(false);
      setProgress(0);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
      <div className="space-y-6">
        <section className="rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card sm:p-7">
          <header>
            <h2 className="font-display text-2xl text-ink-950">Identité du club</h2>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-500">
              Ces informations apparaissent dans l’en-tête, le pied de page, les
              métadonnées et l’affiche du QR Code.
            </p>
          </header>

          <div className="mt-6 grid gap-5">
            <div>
              <Label htmlFor="club_name">Nom du club</Label>
              <Input
                id="club_name"
                value={clubName}
                onChange={(event) => setClubName(event.target.value)}
                maxLength={120}
                required
              />
            </div>

            <div>
              <Label htmlFor="tagline">Sous-titre</Label>
              <Input
                id="tagline"
                value={tagline}
                onChange={(event) => setTagline(event.target.value)}
                maxLength={160}
                required
              />
              <HelpText>
                Affiché sous le nom du club, par exemple « Bibliothèque
                musicale ».
              </HelpText>
            </div>

            <div>
              <Label htmlFor="site_description">Description du site</Label>
              <Textarea
                id="site_description"
                value={siteDescription}
                onChange={(event) => setSiteDescription(event.target.value)}
                maxLength={500}
                rows={4}
                placeholder="Retrouvez vos artistes et leurs chansons préférées…"
              />
              <HelpText>{siteDescription.length} / 500 caractères.</HelpText>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card sm:p-7">
          <header className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-700 ring-1 ring-inset ring-gold-500/20">
              <QrCode className="size-4" strokeWidth={1.7} />
            </span>
            <div>
              <h2 className="font-display text-2xl text-ink-950">
                Adresse publique et QR Code
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-ink-500">
                L’adresse encodée dans le QR Code. Laissez vide pour utiliser
                automatiquement l’adresse du site en cours.
              </p>
            </div>
          </header>

          <div className="mt-6">
            <Label htmlFor="public_url">Adresse du site</Label>
            <Input
              id="public_url"
              type="url"
              value={publicUrl}
              onChange={(event) => setPublicUrl(event.target.value)}
              placeholder="https://bibliotheque-monclub.vercel.app"
              maxLength={500}
              inputMode="url"
            />
            <HelpText>
              Modifier cette adresse n’invalide pas les QR Codes déjà imprimés
              si le domaine reste le même.
            </HelpText>
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={1.8} />
            ) : (
              <Save className="size-4" strokeWidth={1.8} />
            )}
            {busy ? "Enregistrement…" : "Enregistrer les paramètres"}
          </Button>
        </div>
      </div>

      <aside className="space-y-5 rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-700">
            Logo du club
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            JPG, PNG ou WebP — 5 Mo maximum. Affiché dans l’en-tête, le pied de
            page et l’affiche QR.
          </p>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[220px] overflow-hidden rounded-2xl border border-ink-900/10 bg-cream-200">
          {logoPreview ? (
            <Image
              src={logoPreview}
              alt="Logo du club"
              fill
              unoptimized
              sizes="220px"
              className="object-contain p-4"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-ink-400">
              <ImagePlus className="size-7" strokeWidth={1.4} />
              <span className="text-[11px] uppercase tracking-[0.16em]">
                Aucun logo
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            id="club-logo"
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className="sr-only"
            onChange={(event) => chooseLogo(event.target.files?.[0] ?? null)}
          />
          <label
            htmlFor="club-logo"
            className="flex h-9 cursor-pointer select-none items-center justify-center gap-1.5 rounded-lg border border-ink-900/15 bg-cream-50/60 px-3 text-[13px] font-medium text-ink-900 transition-colors hover:border-gold-500/60 hover:bg-cream-50"
          >
            <Upload className="size-3.5" strokeWidth={1.8} />
            {logoPreview ? "Changer le logo" : "Choisir un logo"}
          </label>
          {logoPreview ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearLogo}
              className="w-full text-bordeaux-700 hover:bg-bordeaux-50 hover:text-bordeaux-800"
            >
              <Trash2 className="size-3.5" strokeWidth={1.8} />
              Retirer le logo
            </Button>
          ) : null}
        </div>

        {logoFile ? (
          <p className="text-[11px] leading-relaxed text-ink-400">
            {logoFile.name} · {formatBytes(logoFile.size)}
          </p>
        ) : null}

        {busy && logoFile ? (
          <UploadProgress value={progress} label="Import du logo" />
        ) : null}
      </aside>
    </form>
  );
}
