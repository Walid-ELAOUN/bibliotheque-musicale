"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  Save,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  createSongAction,
  removeSongPdfFromStorage,
  updateSongAction,
} from "@/app/admin/actions/songs";
import { UploadProgress } from "@/components/admin/upload-progress";
import { Button, buttonClasses } from "@/components/ui/button";
import { HelpText, Input, Label, Select } from "@/components/ui/field";
import { SONG_PDFS_BUCKET } from "@/lib/constants";
import { formatBytes, validatePdfFile } from "@/lib/files";
import type { Artist, SongWithArtist } from "@/lib/types";
import { uploadAdminFile } from "@/lib/upload-client";

type ArtistOption = Pick<Artist, "id" | "name">;

export function SongForm({
  artists,
  song,
  defaultArtistId,
}: {
  artists: ArtistOption[];
  song?: SongWithArtist;
  defaultArtistId?: string;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [artistId, setArtistId] = useState(
    song?.artist_id ?? defaultArtistId ?? artists[0]?.id ?? "",
  );
  const [title, setTitle] = useState(song?.title ?? "");
  const [displayOrder, setDisplayOrder] = useState(
    String(song?.display_order ?? 0),
  );
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  function chooseFile(selected: File | null) {
    if (!selected) return;
    const validationError = validatePdfFile(selected);
    if (validationError) {
      toast.error(validationError);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setFile(selected);
  }

  function resetPdfInput() {
    setFile(null);
    setProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      toast.error("Le titre de la chanson est obligatoire.");
      return;
    }
    if (!artistId) {
      toast.error("Veuillez choisir un artiste.");
      return;
    }

    const order = Number(displayOrder);
    if (!Number.isInteger(order) || order < 0) {
      toast.error("L’ordre d’affichage doit être un nombre entier positif ou nul.");
      return;
    }

    if (!song && !file) {
      toast.error("Veuillez joindre le fichier PDF des paroles.");
      return;
    }

    const submitter = (event.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const continueAfter = !song && submitter?.value === "continue";

    setBusy(true);
    setProgress(0);
    let uploaded: Awaited<ReturnType<typeof uploadAdminFile>> | null = null;

    try {
      if (file) {
        uploaded = await uploadAdminFile({
          bucket: SONG_PDFS_BUCKET,
          file,
          folder: "songs",
          onProgress: setProgress,
        });
      }

      const payload = {
        artist_id: artistId,
        title: trimmedTitle,
        pdf_path: uploaded?.path,
        pdf_original_name:
          uploaded?.originalName ?? song?.pdf_original_name ?? null,
        display_order: order,
      };

      const result = song
        ? await updateSongAction(song.id, payload)
        : await createSongAction(payload);

      if (!result.ok) {
        if (uploaded) await removeSongPdfFromStorage(uploaded.path);
        toast.error(result.error);
        return;
      }

      if ("warning" in result && result.warning) {
        toast.warning(result.warning);
      }

      toast.success(song ? "Chanson mise à jour." : "Chanson ajoutée.");

      if (continueAfter) {
        setTitle("");
        setDisplayOrder("0");
        resetPdfInput();
        titleInputRef.current?.focus();
      } else {
        router.push("/admin/chansons");
        router.refresh();
      }
    } catch (error) {
      if (uploaded) await removeSongPdfFromStorage(uploaded.path);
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

  const currentPdfUrl = song
    ? song.pdf_path.startsWith("/")
      ? song.pdf_path
      : `/api/pdf/${song.id}`
    : null;

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <div className="space-y-6 rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card sm:p-7">
        <div>
          <Label htmlFor="artist_id">Artiste</Label>
          <Select
            id="artist_id"
            value={artistId}
            onChange={(event) => setArtistId(event.target.value)}
            required
          >
            {artists.map((artist) => (
              <option key={artist.id} value={artist.id}>
                {artist.name}
              </option>
            ))}
          </Select>
          <HelpText>
            La chanson apparaîtra dans la page publique de cet artiste.
          </HelpText>
        </div>

        <div>
          <Label htmlFor="title">Titre de la chanson</Label>
          <Input
            id="title"
            ref={titleInputRef}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex. Enta Omri"
            required
            maxLength={200}
            autoFocus={!song}
          />
          <HelpText>
            Le lien public est créé automatiquement à partir du titre.
          </HelpText>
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
            href="/admin/chansons"
            className={buttonClasses("secondary", "md")}
          >
            Annuler
          </Link>
          {!song ? (
            <Button
              type="submit"
              name="intent"
              value="continue"
              variant="secondary"
              disabled={busy}
            >
              <Plus className="size-4" strokeWidth={1.8} />
              Enregistrer et ajouter une autre
            </Button>
          ) : null}
          <Button type="submit" name="intent" value="save" disabled={busy}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" strokeWidth={1.8} />
            ) : (
              <Save className="size-4" strokeWidth={1.8} />
            )}
            {busy
              ? file
                ? "Import en cours…"
                : "Enregistrement…"
              : song
                ? "Enregistrer les modifications"
                : "Ajouter la chanson"}
          </Button>
        </div>
      </div>

      <aside className="space-y-5 rounded-2xl border border-ink-900/10 bg-cream-50 p-5 shadow-card">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-700">
            Fichier des paroles
          </p>
          <p className="mt-1 text-[12px] leading-relaxed text-ink-500">
            PDF uniquement — 25 Mo maximum. Le fichier s’ouvre dans le lecteur
            intégré, sans téléchargement.
          </p>
        </div>

        {song ? (
          <div className="rounded-xl border border-ink-900/10 bg-cream-100/70 p-3.5">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-700">
                <FileText className="size-4" strokeWidth={1.7} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[12px] font-medium text-ink-800">
                  {song.pdf_original_name || "PDF actuel"}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-400">
                  Fichier actuellement en ligne
                </p>
              </div>
            </div>
            {currentPdfUrl ? (
              <a
                href={currentPdfUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-navy-700 hover:text-navy-800"
              >
                <ExternalLink className="size-3" strokeWidth={1.8} />
                Ouvrir le PDF
              </a>
            ) : null}
          </div>
        ) : null}

        <div className="rounded-xl border border-dashed border-ink-900/15 bg-cream-100/40 p-4">
          <input
            ref={fileInputRef}
            id="song-pdf"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(event) => chooseFile(event.target.files?.[0] ?? null)}
          />
          <label
            htmlFor="song-pdf"
            className={buttonClasses("secondary", "sm", "w-full cursor-pointer")}
          >
            <Upload className="size-3.5" strokeWidth={1.8} />
            {file ? "Choisir un autre PDF" : song ? "Remplacer le PDF" : "Choisir le PDF"}
          </label>

          {file ? (
            <div className="mt-3">
              <p className="truncate text-[12px] font-medium text-ink-800">
                {file.name}
              </p>
              <p className="mt-0.5 text-[11px] text-ink-400">
                {formatBytes(file.size)} — prêt à être importé
              </p>
            </div>
          ) : (
            <p className="mt-3 text-[11px] leading-relaxed text-ink-400">
              {song
                ? "Laissez vide pour conserver le fichier actuel."
                : "Le fichier est obligatoire à la création."}
            </p>
          )}
        </div>

        {busy && file ? (
          <UploadProgress value={progress} label="Import du PDF" />
        ) : null}

        {song ? (
          <div className="rounded-xl bg-cream-100/60 px-3.5 py-3 text-[11px] leading-relaxed text-ink-500">
            « {song.title} » — {song.artist?.name ?? "artiste inconnu"}.
            {song.views_count > 0
              ? ` ${song.views_count.toLocaleString("fr-FR")} consultation(s) enregistrée(s).`
              : " Aucune consultation enregistrée pour l’instant."}
          </div>
        ) : (
          <p className="text-[11px] leading-relaxed text-ink-400">
            Astuce : après l’ajout, utilisez « Enregistrer et ajouter une autre »
            pour traiter tout un répertoire sans quitter la page.
          </p>
        )}
      </aside>
    </form>
  );
}
