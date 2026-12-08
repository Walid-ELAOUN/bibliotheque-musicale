"use client";

import QRCode from "qrcode";

const CREAM = "#f8f3ea";
const CREAM_LIGHT = "#fdfbf7";
const INK = "#0a1424";
const NAVY = "#12213a";
const GOLD = "#9f7c42";
const MUTED = "#687386";

function getDisplayFamily(): string {
  try {
    const probe = document.createElement("span");
    probe.className = "font-display";
    probe.style.position = "absolute";
    probe.style.opacity = "0";
    probe.style.pointerEvents = "none";
    probe.textContent = "A";
    document.body.appendChild(probe);
    const family = getComputedStyle(probe).fontFamily;
    probe.remove();
    return family || "Georgia, serif";
  } catch {
    return "Georgia, serif";
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image QR illisible."));
    image.src = src;
  });
}

function drawCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  maxWidth: number,
  baseSize: number,
  font: (size: number) => string,
  color: string,
  letterSpacing = 0,
) {
  let size = baseSize;
  ctx.fillStyle = color;
  do {
    ctx.font = font(size);
    if (ctx.measureText(text).width + letterSpacing * text.length <= maxWidth) break;
    size -= 4;
  } while (size > 20);

  if (letterSpacing) {
    const totalWidth =
      ctx.measureText(text).width + letterSpacing * Math.max(0, text.length - 1);
    let x = (ctx.canvas.width - totalWidth) / 2;
    for (const char of text) {
      ctx.fillText(char, x, y);
      x += ctx.measureText(char).width + letterSpacing;
    }
    return;
  }

  ctx.textAlign = "center";
  ctx.fillText(text, ctx.canvas.width / 2, y);
}

function drawOrnament(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  for (let i = 0; i < 2; i += 1) {
    const half = size / 2 - i * (size / 5);
    ctx.beginPath();
    ctx.moveTo(0, -half);
    ctx.lineTo(half, 0);
    ctx.lineTo(0, half);
    ctx.lineTo(-half, 0);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawLogoMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  top: number,
  width: number,
  height: number,
) {
  const left = cx - width / 2;
  const right = cx + width / 2;
  const bottom = top + height;

  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(left, bottom);
  ctx.lineTo(left, top + width / 2);
  ctx.bezierCurveTo(
    left,
    top + width * 0.15,
    cx - width * 0.28,
    top,
    cx,
    top,
  );
  ctx.bezierCurveTo(
    cx + width * 0.28,
    top,
    right,
    top + width * 0.15,
    right,
    top + width / 2,
  );
  ctx.lineTo(right, bottom);
  ctx.stroke();

  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, bottom);
  ctx.lineTo(cx, top + 45);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.17, bottom);
  ctx.lineTo(cx - width * 0.17, top + 75);
  ctx.moveTo(cx + width * 0.17, bottom);
  ctx.lineTo(cx + width * 0.17, top + 75);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(cx, top + 22, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

export async function buildQrAssets({
  url,
  clubName,
  tagline,
}: {
  url: string;
  clubName: string;
  tagline: string;
}): Promise<{ qrDataUrl: string; posterDataUrl: string }> {
  await document.fonts.ready.catch(() => undefined);

  const qrDataUrl = await QRCode.toDataURL(url, {
    width: 1600,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: INK, light: "#ffffff" },
  });

  const W = 2480;
  const H = 3508;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible.");

  const displayFamily = getDisplayFamily();
  const display = (size: number, weight = 600) =>
    `${weight} ${size}px ${displayFamily}`;
  const sans = (size: number, weight = 500) =>
    `${weight} ${size}px ui-sans-serif, system-ui, sans-serif`;

  // Fond et cadres
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(159,124,66,0.65)";
  ctx.lineWidth = 4;
  ctx.strokeRect(110, 110, W - 220, H - 220);
  ctx.strokeStyle = "rgba(18,33,58,0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(136, 136, W - 272, H - 272);

  // Arche décorative en fond
  ctx.save();
  ctx.strokeStyle = "rgba(159,124,66,0.22)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(330, 1220);
  ctx.bezierCurveTo(330, 480, 830, 300, W / 2, 300);
  ctx.bezierCurveTo(W - 830, 300, W - 330, 480, W - 330, 1220);
  ctx.stroke();
  ctx.restore();

  drawOrnament(ctx, W / 2, 210, 42, "rgba(159,124,66,0.75)");

  // En-tête
  drawCenteredText(
    ctx,
    "BIBLIOTHÈQUE MUSICALE",
    300,
    1700,
    38,
    (size) => sans(size, 600),
    GOLD,
    10,
  );

  drawLogoMark(ctx, W / 2, 390, 230, 280);

  drawCenteredText(
    ctx,
    tagline.toUpperCase(),
    870,
    1700,
    42,
    (size) => sans(size, 500),
    MUTED,
    7,
  );

  // Filet et invitation
  ctx.strokeStyle = "rgba(159,124,66,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 260, 935);
  ctx.lineTo(W / 2 + 260, 935);
  ctx.stroke();
  drawOrnament(ctx, W / 2, 935, 32, GOLD);

  drawCenteredText(
    ctx,
    "Scannez pour découvrir",
    1045,
    1600,
    82,
    (size) => display(size, 500),
    INK,
  );

  // Panneau QR
  const panel = { x: 490, y: 1120, width: 1500, height: 1740 };
  ctx.save();
  ctx.shadowColor = "rgba(8,13,24,0.16)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = CREAM_LIGHT;
  roundedRect(ctx, panel.x, panel.y, panel.width, panel.height, 36);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(159,124,66,0.45)";
  ctx.lineWidth = 2;
  roundedRect(ctx, panel.x, panel.y, panel.width, panel.height, 36);
  ctx.stroke();

  const qrSize = 1220;
  const qrImage = await loadImage(qrDataUrl);
  ctx.drawImage(
    qrImage,
    W / 2 - qrSize / 2,
    panel.y + 110,
    qrSize,
    qrSize,
  );

  drawCenteredText(
    ctx,
    "ARTISTES  ·  CHANSONS  ·  PAROLES",
    panel.y + 1480,
    1300,
    38,
    (size) => sans(size, 600),
    GOLD,
    5,
  );

  drawOrnament(ctx, W / 2, panel.y + 1580, 28, GOLD);

  // URL
  drawCenteredText(
    ctx,
    url.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    3060,
    1980,
    58,
    (size) => display(size, 500),
    NAVY,
  );

  ctx.strokeStyle = "rgba(159,124,66,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(420, 3190);
  ctx.lineTo(W - 420, 3190);
  ctx.stroke();

  drawCenteredText(
    ctx,
    "Accès libre pour les membres du club — sans inscription",
    3270,
    1800,
    34,
    (size) => sans(size, 500),
    MUTED,
    1.5,
  );

  drawCenteredText(
    ctx,
    "نادي الغناء",
    3360,
    800,
    38,
    () => `400 38px ${displayFamily}`,
    "rgba(18,33,58,0.55)",
  );

  return { qrDataUrl, posterDataUrl: canvas.toDataURL("image/png") };
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
