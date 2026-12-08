/**
 * Génère le PDF de démonstration (aucune parole réelle).
 * Usage : npm run pdf:demo
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "demo");
const outFile = join(outDir, "paroles-demo.pdf");

const CREAM = rgb(0.973, 0.953, 0.918);
const INK = rgb(0.133, 0.114, 0.094);
const BORDEAUX = rgb(0.373, 0.106, 0.157);
const GOLD = rgb(0.725, 0.573, 0.333);
const MUTED = rgb(0.46, 0.42, 0.37);

const doc = await PDFDocument.create();
doc.setTitle("Paroles — document de démonstration");
doc.setSubject("Démonstration du lecteur PDF de la bibliothèque musicale");
doc.setAuthor("Bibliothèque musicale du club");
doc.setCreator("Bibliothèque musicale du club");

const serif = await doc.embedFont(StandardFonts.TimesRoman);
const serifBold = await doc.embedFont(StandardFonts.TimesRomanBold);
const serifItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
const sans = await doc.embedFont(StandardFonts.Helvetica);
const sansBold = await doc.embedFont(StandardFonts.HelveticaBold);

const A4 = { width: 595.28, height: 841.89 };

function frame(page, pageLabel) {
  const { width, height } = page.getSize();
  page.drawRectangle({ x: 0, y: 0, width, height, color: CREAM });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: width - 68,
    height: height - 68,
    borderColor: GOLD,
    borderWidth: 0.8,
  });
  page.drawRectangle({
    x: 41,
    y: 41,
    width: width - 82,
    height: height - 82,
    borderColor: BORDEAUX,
    borderWidth: 0.35,
    opacity: 0.55,
    borderOpacity: 0.55,
  });

  // Arche décorative
  page.drawSvgPath(
    `M ${width / 2 - 108} 600 C ${width / 2 - 108} 470, ${width / 2 - 62} 415, ${width / 2} 415 C ${width / 2 + 62} 415, ${width / 2 + 108} 470, ${width / 2 + 108} 600`,
    {
      borderColor: GOLD,
      borderWidth: 0.6,
      borderOpacity: 0.45,
    },
  );
  page.drawSvgPath(
    `M ${width / 2 - 96} 600 C ${width / 2 - 96} 482, ${width / 2 - 55} 430, ${width / 2} 430 C ${width / 2 + 55} 430, ${width / 2 + 96} 482, ${width / 2 + 96} 600`,
    {
      borderColor: GOLD,
      borderWidth: 0.3,
      borderOpacity: 0.3,
    },
  );
  page.drawCircle({
    x: width / 2,
    y: 424,
    size: 2.6,
    color: GOLD,
  });

  page.drawText("BIBLIOTHÈQUE MUSICALE DU CLUB", {
    x: 0,
    y: height - 72,
    size: 7.5,
    font: sansBold,
    color: GOLD,
    characterSpacing: 1.8,
    width,
    textAlign: "center",
  });

  page.drawText("Document de démonstration", {
    x: 0,
    y: 76,
    size: 7,
    font: sans,
    color: MUTED,
    width,
    textAlign: "center",
  });

  page.drawText(pageLabel, {
    x: width - 72,
    y: 76,
    size: 7,
    font: sans,
    color: MUTED,
    textAlign: "right",
  });
}

// ---------------------------------------------------------------------------
// Page 1
// ---------------------------------------------------------------------------
const page1 = doc.addPage([A4.width, A4.height]);
frame(page1, "1 / 2");

page1.drawText("Paroles", {
  x: 0,
  y: 545,
  size: 56,
  font: serifBold,
  color: INK,
  width: A4.width,
  textAlign: "center",
});

page1.drawText("Chanson de démonstration", {
  x: 0,
  y: 512,
  size: 15,
  font: serifItalic,
  color: BORDEAUX,
  width: A4.width,
  textAlign: "center",
});

page1.drawLine({
  start: { x: A4.width / 2 - 38, y: 490 },
  end: { x: A4.width / 2 + 38, y: 490 },
  thickness: 0.7,
  color: GOLD,
});

const paragraph = (text, y, { size = 11.5, font = serif, color = MUTED, maxWidth = 380 } = {}) => {
  const words = text.split(" ");
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  lines.forEach((line, index) => {
    page1.drawText(line, {
      x: A4.width / 2 - maxWidth / 2,
      y: y - index * (size * 1.55),
      size,
      font,
      color,
      width: maxWidth,
      textAlign: "center",
    });
  });
  return y - (lines.length - 1) * (size * 1.55);
};

paragraph(
  "Ce fichier ne contient aucune parole réelle. Il accompagne les données de démonstration de la bibliothèque.",
  450,
  { size: 12.5, font: serifItalic, color: INK },
);
paragraph(
  "Il permet de vérifier le lecteur PDF intégré : navigation entre les pages, zoom avant et arrière, affichage du numéro de page et mode plein écran, sur ordinateur comme sur téléphone.",
  405,
  { maxWidth: 360 },
);

page1.drawRectangle({
  x: 105,
  y: 250,
  width: A4.width - 210,
  height: 105,
  color: rgb(0.98, 0.97, 0.945),
  borderColor: GOLD,
  borderWidth: 0.4,
  borderOpacity: 0.45,
});

page1.drawText("À FAIRE", {
  x: 0,
  y: 330,
  size: 7,
  font: sansBold,
  color: BORDEAUX,
  characterSpacing: 1.6,
  width: A4.width,
  textAlign: "center",
});

paragraph(
  "Connectez votre projet Supabase, puis importez vos propres fichiers PDF depuis l’espace administrateur. Chaque chanson peut avoir ses paroles.",
  310,
  { size: 10.5, font: serif, color: INK, maxWidth: 300 },
);

page1.drawText("· · ·", {
  x: 0,
  y: 170,
  size: 18,
  font: serif,
  color: GOLD,
  width: A4.width,
  textAlign: "center",
  opacity: 0.8,
});

// ---------------------------------------------------------------------------
// Page 2
// ---------------------------------------------------------------------------
const page2 = doc.addPage([A4.width, A4.height]);
frame(page2, "2 / 2");

page2.drawText("Importer vos paroles", {
  x: 0,
  y: 600,
  size: 34,
  font: serifBold,
  color: INK,
  width: A4.width,
  textAlign: "center",
});

page2.drawText("Le parcours administrateur, en quatre étapes", {
  x: 0,
  y: 568,
  size: 12,
  font: serifItalic,
  color: MUTED,
  width: A4.width,
  textAlign: "center",
});

const steps = [
  ["01", "Ouvrez l’espace administrateur", "Connectez-vous avec le compte du club, depuis /admin."],
  ["02", "Ajoutez ou choisissez un artiste", "La photo, la description et l’ordre d’affichage sont modifiables."],
  ["03", "Importez le PDF des paroles", "Le fichier est stocké dans Supabase Storage, jamais sur le serveur Vercel."],
  ["04", "Enregistrez la chanson", "Elle apparaît immédiatement dans la bibliothèque publique."],
];

let top = 500;
for (const [number, title, body] of steps) {
  page2.drawText(number, {
    x: 95,
    y: top,
    size: 17,
    font: serifBold,
    color: GOLD,
  });
  page2.drawText(title, {
    x: 135,
    y: top,
    size: 13.5,
    font: serifBold,
    color: INK,
  });
  page2.drawText(body, {
    x: 135,
    y: top - 18,
    size: 9.6,
    font: sans,
    color: MUTED,
    maxWidth: 360,
  });
  top -= 88;
}

page2.drawLine({
  start: { x: 95, y: 155 },
  end: { x: A4.width - 95, y: 155 },
  thickness: 0.5,
  color: GOLD,
  opacity: 0.5,
});

page2.drawText("« Retrouvez vos artistes et leurs chansons préférées. »", {
  x: 0,
  y: 128,
  size: 11,
  font: serifItalic,
  color: BORDEAUX,
  width: A4.width,
  textAlign: "center",
});

mkdirSync(outDir, { recursive: true });
writeFileSync(outFile, await doc.save());
console.log(`[pdf:demo] PDF de démonstration généré : ${outFile}`);
