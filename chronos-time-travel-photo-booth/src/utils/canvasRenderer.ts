import { TimeTravelItem } from "../types";

/**
 * Loads an image from a base64 or URL safely
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Render a vintage multi-shot photo booth strip onto a high-res Canvas
 */
export async function renderPhotoStripCanvas({
  items,
  theme = "classic",
  title = "CHRONOS TIME-TRAVEL BOOTH",
  subtitle = "TEMPORAL PASSPORT ARCHIVE",
  filter = "normal",
}: {
  items: TimeTravelItem[];
  theme: "classic" | "vintage-film" | "cyber" | "polaroid" | "victorian";
  title?: string;
  subtitle?: string;
  filter?: string;
}): Promise<string> {
  if (items.length === 0) {
    throw new Error("At least one photo is required for the photo strip");
  }

  const loadedImages: HTMLImageElement[] = [];
  for (const item of items) {
    const img = await loadImage(item.transformedImage);
    loadedImages.push(img);
  }

  // Dimensions
  const photoWidth = 720;
  const photoHeight = 720;
  const paddingX = 60;
  const paddingTop = 120;
  const gap = 40;
  const bottomFooterHeight = 160;

  const totalWidth = photoWidth + paddingX * 2;
  const totalHeight = paddingTop + items.length * photoHeight + (items.length - 1) * gap + bottomFooterHeight;

  const canvas = document.createElement("canvas");
  canvas.width = totalWidth;
  canvas.height = totalHeight;
  const ctx = canvas.getContext("2d")!;

  // 1. Background styling based on theme
  if (theme === "classic") {
    ctx.fillStyle = "#F8F6F0";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    // Subtle paper border
    ctx.strokeStyle = "#E2DDD5";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, totalWidth - 20, totalHeight - 20);
  } else if (theme === "vintage-film") {
    ctx.fillStyle = "#121212";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    // 35mm film perforations on left and right
    ctx.fillStyle = "#262626";
    const perfH = 28;
    const perfW = 20;
    const perfGap = 24;
    for (let y = 30; y < totalHeight - 30; y += perfH + perfGap) {
      ctx.fillRect(16, y, perfW, perfH);
      ctx.fillRect(totalWidth - 16 - perfW, y, perfW, perfH);
    }
  } else if (theme === "cyber") {
    ctx.fillStyle = "#0A0D14";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    // Neon borders
    ctx.strokeStyle = "#06B6D4";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, totalWidth - 28, totalHeight - 28);
    ctx.strokeStyle = "#EC4899";
    ctx.lineWidth = 1;
    ctx.strokeRect(20, 20, totalWidth - 40, totalHeight - 40);
  } else if (theme === "victorian") {
    ctx.fillStyle = "#EFE6D5";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    // Ornate gold border
    ctx.strokeStyle = "#B8860B";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, totalWidth - 36, totalHeight - 36);
    ctx.strokeStyle = "#8B5A2B";
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, totalWidth - 56, totalHeight - 56);
  } else {
    // Polaroid white
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, totalWidth, totalHeight);
    ctx.strokeStyle = "#E5E7EB";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, totalWidth - 24, totalHeight - 24);
  }

  // 2. Header Text
  ctx.textAlign = "center";
  if (theme === "vintage-film" || theme === "cyber") {
    ctx.fillStyle = theme === "cyber" ? "#22D3EE" : "#FAFAFA";
  } else if (theme === "victorian") {
    ctx.fillStyle = "#4A3525";
  } else {
    ctx.fillStyle = "#1E293B";
  }

  ctx.font = "bold 32px 'Courier New', monospace, sans-serif";
  ctx.fillText(title, totalWidth / 2, 60);

  ctx.font = "16px 'Courier New', monospace, sans-serif";
  ctx.fillStyle = theme === "cyber" ? "#F472B6" : theme === "vintage-film" ? "#A3A3A3" : "#64748B";
  ctx.fillText(subtitle, totalWidth / 2, 90);

  // 3. Draw Photos
  let currentY = paddingTop;
  for (let i = 0; i < loadedImages.length; i++) {
    const img = loadedImages[i];
    const item = items[i];

    // Photo frame shadow / border
    if (theme === "classic" || theme === "polaroid") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(paddingX - 6, currentY - 6, photoWidth + 12, photoHeight + 12);
      ctx.strokeStyle = "#D1D5DB";
      ctx.lineWidth = 1;
      ctx.strokeRect(paddingX - 6, currentY - 6, photoWidth + 12, photoHeight + 12);
    } else if (theme === "victorian") {
      ctx.strokeStyle = "#C5A059";
      ctx.lineWidth = 4;
      ctx.strokeRect(paddingX - 4, currentY - 4, photoWidth + 8, photoHeight + 8);
    }

    // Apply canvas filters if requested
    ctx.save();
    if (filter === "sepia") {
      ctx.filter = "sepia(0.85) contrast(1.1) brightness(0.95)";
    } else if (filter === "bw") {
      ctx.filter = "grayscale(1) contrast(1.25)";
    } else if (filter === "vintage-film") {
      ctx.filter = "sepia(0.3) saturate(1.2) contrast(1.1)";
    } else if (filter === "daguerreotype") {
      ctx.filter = "grayscale(1) contrast(1.4) brightness(0.9) sepia(0.2)";
    }

    // Crop center square
    const minDim = Math.min(img.width, img.height);
    const sx = (img.width - minDim) / 2;
    const sy = (img.height - minDim) / 2;

    ctx.drawImage(img, sx, sy, minDim, minDim, paddingX, currentY, photoWidth, photoHeight);
    ctx.restore();

    // Era label badge on bottom right of photo
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(paddingX + 16, currentY + photoHeight - 48, 320, 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${item.eraName} (${item.yearRange})`, paddingX + 28, currentY + photoHeight - 24);

    currentY += photoHeight + gap;
  }

  // 4. Footer timestamp and stamp seal
  const footerY = totalHeight - 90;
  ctx.textAlign = "center";
  const dateString = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  if (theme === "vintage-film" || theme === "cyber") {
    ctx.fillStyle = theme === "cyber" ? "#38BDF8" : "#E5E5E5";
  } else if (theme === "victorian") {
    ctx.fillStyle = "#5C3A21";
  } else {
    ctx.fillStyle = "#334155";
  }

  ctx.font = "bold 20px 'Courier New', monospace, sans-serif";
  ctx.fillText(`★ TIME JUMP LOGGED: ${dateString.toUpperCase()} ★`, totalWidth / 2, footerY);

  ctx.font = "14px 'Courier New', monospace, sans-serif";
  ctx.fillStyle = theme === "cyber" ? "#F472B6" : theme === "vintage-film" ? "#737373" : "#64748B";
  ctx.fillText("CHRONOS TEMPORAL PHOTOGRAM ARCHIVE • VERIFIED NO TEMPORAL PARADOX", totalWidth / 2, footerY + 28);

  return canvas.toDataURL("image/png");
}

/**
 * Render Before & After Comparison Card
 */
export async function renderComparisonCanvas({
  originalUrl,
  transformedUrl,
  eraName,
  yearRange,
  role,
}: {
  originalUrl: string;
  transformedUrl: string;
  eraName: string;
  yearRange: string;
  role: string;
}): Promise<string> {
  const [origImg, transImg] = await Promise.all([loadImage(originalUrl), loadImage(transformedUrl)]);

  const width = 1280;
  const height = 720;
  const halfWidth = width / 2;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  // Dark background
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, width, height);

  // Left: Original
  const minOrig = Math.min(origImg.width, origImg.height);
  ctx.drawImage(origImg, (origImg.width - minOrig) / 2, (origImg.height - minOrig) / 2, minOrig, minOrig, 0, 0, halfWidth, height);

  // Right: Transformed
  const minTrans = Math.min(transImg.width, transImg.height);
  ctx.drawImage(transImg, (transImg.width - minTrans) / 2, (transImg.height - minTrans) / 2, minTrans, minTrans, halfWidth, 0, halfWidth, height);

  // Center divider line with glow
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(halfWidth, 0);
  ctx.lineTo(halfWidth, height);
  ctx.stroke();

  // Badges
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(24, 24, 200, 44);
  ctx.fillStyle = "#F8FAFC";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("PRESENT DAY (2026)", 40, 52);

  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.fillRect(halfWidth + 24, 24, 380, 44);
  ctx.fillStyle = "#FBBF24";
  ctx.fillText(`${eraName.toUpperCase()} (${yearRange})`, halfWidth + 40, 52);

  // Bottom caption bar
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.fillRect(0, height - 70, width, 70);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`Role: ${role} • Created with Chronos Time-Travel Photo Booth`, width / 2, height - 28);

  return canvas.toDataURL("image/png");
}

/**
 * Trigger browser file download
 */
export function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
