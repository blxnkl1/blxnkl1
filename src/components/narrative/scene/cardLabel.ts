import * as THREE from "three";
import type { DeckItem } from "@/content/narrative";
import type { Locale } from "@/i18n/config";

interface LabelOptions {
  theme: "dark" | "light";
  locale: Locale;
  /** Theme-adjusted accent colour (hex string). */
  accent: string;
}

function wrapLines(context: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (context.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  return lines;
}

/**
 * Bakes the card title/tag/graphic identifier into a texture. Rebuilt only when
 * the theme or locale changes; disposed with the card material.
 */
export function createCardLabelTexture(item: DeckItem, options: LabelOptions): THREE.CanvasTexture {
  const { theme, locale, accent } = options;
  const width = 720;
  const height = 1000;
  const pad = 48;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");

  const texture = new THREE.CanvasTexture(canvas);
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  if (!context) return texture;

  let cancelled = false;
  texture.userData.cancel = () => {
    cancelled = true;
  };

  const ink = theme === "light" ? "#0B1F16" : "#F5F9F6";
  const rtl = locale === "fa";
  const latin = `"Space Grotesk", system-ui, sans-serif`;
  const persian = `"Vazirmatn", system-ui, sans-serif`;

  context.clearRect(0, 0, width, height);

  // Graphic identifier
  context.save();
  context.globalAlpha = 0.62;
  context.strokeStyle = accent;
  context.fillStyle = accent;
  context.lineWidth = 13;
  context.lineCap = "round";
  context.lineJoin = "round";

  if (item.mark === "grid") {
    for (let y = 0; y < 3; y += 1) {
      for (let x = 0; x < 3; x += 1) {
        context.globalAlpha = 0.28 + ((x + y) % 2) * 0.22;
        context.strokeRect(220 + x * 92, 210 + y * 92, 58, 58);
      }
    }
  } else if (item.logo) {
    // Keep the existing accent ring as the logo's backdrop.
    context.globalAlpha = 0.9;
    context.beginPath();
    context.arc(width / 2, 390, 205, 0.2, Math.PI * 1.78);
    context.stroke();
  } else {
    const mark = item.mark ?? item.name.charAt(0);
    context.globalAlpha = 0.58;
    context.font = `500 330px ${latin}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(mark, width / 2, 390);
    context.globalAlpha = 0.9;
    context.beginPath();
    context.arc(width / 2, 390, 205, 0.2, Math.PI * 1.78);
    context.stroke();
  }
  context.restore();

  // Title
  context.textBaseline = "alphabetic";
  context.textAlign = rtl ? "right" : "left";
  context.direction = rtl ? "rtl" : "ltr";
  context.font = `600 84px ${latin}`;
  context.fillStyle = ink;
  const lines = wrapLines(context, item.name, width - pad * 2);
  let y = height - pad - 14;
  const x = rtl ? width - pad : pad;
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    context.fillText(lines[i], x, y);
    y -= 88;
  }

  // Division / project tag
  context.font = `500 32px ${rtl ? persian : latin}`;
  context.fillStyle = accent;
  context.fillText(item.tag[locale], x, y - 6);

  if (item.logo) {
    // Bake the logo into the same card texture; contain-fit keeps its aspect
    // ratio, and the texture is only re-uploaded once the image arrives.
    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (cancelled) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const box = 420;
      const scale = Math.min(box / image.naturalWidth, box / image.naturalHeight);
      const drawWidth = image.naturalWidth * scale;
      const drawHeight = image.naturalHeight * scale;
      ctx.drawImage(
        image,
        width / 2 - drawWidth / 2,
        390 - drawHeight / 2,
        drawWidth,
        drawHeight,
      );
      texture.needsUpdate = true;
    };
    image.src = item.logo;
  }

  return texture;
}
