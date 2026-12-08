/**
 * Copie le worker PDF.js, les CMap et les polices standard dans /public/pdfjs.
 *
 * Ces fichiers sont servis par le site lui-même (pas de CDN externe) :
 * - le worker permet un rendu hors du thread principal ;
 * - les CMap sont indispensables au rendu correct de nombreux PDF arabes ;
 * - les polices standard évitent les PDF incomplets.
 *
 * Exécuté automatiquement après `npm install`.
 */
import { cpSync, existsSync, mkdirSync, copyFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pdfjs = join(root, "node_modules", "pdfjs-dist");
const out = join(root, "public", "pdfjs");

if (!existsSync(pdfjs)) {
  console.warn("[pdf-assets] pdfjs-dist introuvable, copie ignorée.");
  process.exit(0);
}

mkdirSync(out, { recursive: true });

const worker = join(pdfjs, "build", "pdf.worker.min.mjs");
if (existsSync(worker)) {
  copyFileSync(worker, join(out, "pdf.worker.min.mjs"));
  console.log("[pdf-assets] worker copié.");
}

for (const dir of ["cmaps", "standard_fonts", "wasm"]) {
  const src = join(pdfjs, dir);
  if (existsSync(src)) {
    cpSync(src, join(out, dir), { recursive: true });
    console.log(`[pdf-assets] ${dir} copié.`);
  }
}
