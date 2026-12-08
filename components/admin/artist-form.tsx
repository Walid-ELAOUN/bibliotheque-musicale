"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ImagePlus,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  createArtistAction,
  updateArtistAction,
} from "@/app/admin/actions/artists";
import { UploadProgress } from "@/components/admin/upload-progress";
import { Button, buttonClasses } from "@/components/ui/button";
import {
  HelpText,
  Input,
  Label,
  Textarea,
} from "@/components/ui/field";
import { ARTIST_IMAGES_BUCKET } from "@/lib/constants";
import { formatBytes, validateImageFile } from "@/lib/files";
import type { Artist } from "@/lib/types";
import { uploadAdminFile } from "@/lib/upload-client";

export function ArtistForm({ artist }: { artist?: Artist }) {
  const router = useRouter();
  const mode = artist ? "edit" : "create";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(artist?.name ?? "");
  const [description, setDescription] = useState(artist?.description ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    String(artist?.display_order ?? 0),
  );

  const [file, setFile] = useState<File | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  const preview = objectUrl ?? (removeImage ? null : artist?.image_url ?? null);

  function chooseFile(selected: File | null) {
    if (!selected) return;

    const validationError = validateImageFile(selected);
    if (validationError) {
      toast.error(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setFile(selected);
    setObjectUrl(URL.createObjectURL(selected));
    setRemoveImage(false);
  }

  function clearImage() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    setFile(null);
    setObjectUrl(null);
    setRemoveImage(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      toast.error("Le nom de l’artiste doit contenir au moins 2 caractères.");
      return;
    }

    const order = Number(displayOrder);
    if (!Number.isInteger(order) || order < 0) {
      toast.error("L’ordre d’affichage doit être un nombre entier positif ou nul.");
      return;
    }

    setBusy(true);
    setProgress(0);

    try {
      let imageUrl = removeImage ? null : (artist?.image_url ?? null);

      if (file) {
        const uploaded = await uploadAdminFile({
          bucket: ARTIST_IMAGES_BUCKET,
          file,
          folder: "artists",
          onProgress: setProgress,
        });
        imageUrl = uploaded.publicUrl;
      }

      const payload = {
        name: trimmedName,
        description: description.trim() || null,
        display_order: order,
        image_url: imageUrl,
        remove_image: removeImage && !file,
      };

      const result = artist
        ? await updateArtistAction(artist.id, payload)
        : await createArtistAction(payload);

      if (!result.ok) {
        toast.error(result.error);
        return;
      }

      if ("warning" in result && result.warning) {
        toast.warning(result.warning);
      }

      toast.success(
        artist ? "Artiste mis à jour." : "Artiste ajouté à la bibliothèque.",
      );
      router.push("/admin/artistes");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "L’enregistrement a échoué. Veuillez réessayer.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
    >
      <div className="space-y-6 rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card sm:p-7">
        <div>
          <Label htmlFor="name">Nom de l’artiste</Label>
          <Input
            id="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Oum Kalthoum"
            required
            maxLength={160}
            autoFocus
          />
          <HelpText>
            Le lien public est créé automatiquement à partir du nom.
          </HelpText>
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Quelques mots sur l’artiste, son répertoire, son histoire…"
            maxLength={2000}
            rows={6}
          />
          <HelpText>{description.length} / 2000 caractères.</HelpText>
        </div>

        <div className="max-w-[220px]">
          <Label htmlFor="display_order">Ordre d’affichage</Label>
          <Input
            id="display_order"
            type="number"
            min={0}
            step={1}
            value={displayOrder}
            onChange={(event) => setDisplayOrder(event.target.value)}
          />
          <HelpText>Les plus petits nombres apparaissent en premier.</HelpText>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-ink-900/8 pt-5 sm:flex-row sm:justify-end">
          <Link
            href="/admin/artistes"
            className={buttonClasses("secondary", "md")}
          >
            Annuler
          </Link>
          <Button type="submit" disabled={busy}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={1.8} />
            ) : (
              <Save className="size-4" strokeWidth={1.8} />
            )}
            {busy
              ? file
                ? "Import en cours…"
                : "Enregistrement…"
              : artist
                ? "Enregistrer les modifications"
                : "Ajouter l’artiste"}
          </Button>
        </div>
      </div>

      <aside className="space-y-5 rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-700">
            Portrait
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            JPG, PNG ou WebP — 5 Mo maximum. Un format portrait est idéal.
          </p>
        </div>

        <div className="relative aspect-[4/5] overflow-hidden rounded-xl border border-ink-900/10 bg-cream-200">
          {preview ? (
            <Image
              src={preview}
              alt="Aperçu du portrait"
              fill
              unoptimized
              sizes="320px"
              className="object-cover"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 text-ink-400">
              <ImagePlus className="size-7" strokeWidth={1.4} />
              <span className="text-[11px] uppercase tracking-[0.16em]">
                Aucune image
              </span>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            className="sr-only"
            id="artist-image"
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
          />
          <label
            htmlFor="artist-image"
            className={buttonClasses("secondary", "sm", "w-full cursor-pointer")}
          >
            <Upload className="size-3.5" strokeWidth={1.8} />
            {preview ? "Changer l’image" : "Choisir une image"}
          </label>
          {preview ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearImage}
              className="w-full text-bordeaux-700 hover:bg-bordeaux-50 hover:text-bordeaux-800"
            >
              <Trash2 className="size-3.5" strokeWidth={1.8} />
              Retirer l’image
            </Button>
          ) : null}
        </div>

        {file ? (
          <p className="text-[11px] leading-relaxed text-ink-400">
            {file.name} · {formatBytes(file.size)}
          </p>
        ) : null}

        {busy && file ? (
          <UploadProgress value={progress} label="Import du portrait" />
        ) : null}
      </aside>
    </form>
  );
}
