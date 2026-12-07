export type ImageKind = "logo" | "mockup";
export type CropFit = "cover" | "contain";
export type ImageDraft = { image: HTMLImageElement; zoom: number; x: number; y: number; sourceURL?: string; fit?: CropFit };
export const newDraft = (image: HTMLImageElement, kind: ImageKind = "logo"): ImageDraft => ({ image, zoom: 1, x: 50, y: 50, fit: kind === "mockup" ? "contain" : "cover" });
export const dimensions = { logo: [400, 400], mockup: [720, 1280] } as const;

export function cropBounds(iw: number, ih: number, width: number, height: number, zoom: number, x: number, y: number, fit: CropFit = "cover") {
  const scale = (fit === "contain" ? Math.min(width / iw, height / ih) : Math.max(width / iw, height / ih)) * zoom;
  const sw = width / scale, sh = height / scale;
  return { sx: (iw - sw) * (iw >= sw ? x / 100 : .5), sy: (ih - sh) * (ih >= sh ? y / 100 : .5), sw, sh };
}

export const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

export function panCrop(iw: number, ih: number, width: number, height: number, zoom: number, x: number, y: number, dx: number, dy: number, displayWidth: number, displayHeight: number, fit: CropFit = "cover") {
  const { sx, sy, sw, sh } = cropBounds(iw, ih, width, height, zoom, x, y, fit);
  const maxX = Math.max(0, iw - sw), maxY = Math.max(0, ih - sh);
  return {
    x: maxX > 0.0001 ? clampPercent((sx - dx / Math.max(1, displayWidth) * sw) / maxX * 100) : x,
    y: maxY > 0.0001 ? clampPercent((sy - dy / Math.max(1, displayHeight) * sh) / maxY * 100) : y,
  };
}
export function centerCrop(iw: number, ih: number, width: number, height: number, zoom: number, cx: number, cy: number, fit: CropFit = "cover") {
  const { sw, sh } = cropBounds(iw, ih, width, height, zoom, 50, 50, fit);
  return {
    x: iw-sw > 0.0001 ? clampPercent((cx-sw/2)/(iw-sw)*100) : 50,
    y: ih-sh > 0.0001 ? clampPercent((cy-sh/2)/(ih-sh)*100) : 50,
  };
}

export function drawCrop(canvas: HTMLCanvasElement, draft: ImageDraft, kind: ImageKind) {
  const [width, height] = dimensions[kind];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível processar a imagem.");
  const { image, zoom, x, y } = draft;
  const { sx, sy, sw, sh } = cropBounds(image.naturalWidth, image.naturalHeight, width, height, zoom, x, y, kind === "mockup" ? draft.fit : "cover");
  ctx.imageSmoothingQuality = "high";
  if (kind === "logo") {
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2);
    ctx.clip();
  } else {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
  }
  // Explicit intersection keeps the original aspect ratio and centers white padding when needed.
  const left = Math.max(0, sx), top = Math.max(0, sy);
  const right = Math.min(image.naturalWidth, sx + sw), bottom = Math.min(image.naturalHeight, sy + sh);
  if (right > left && bottom > top) {
    ctx.drawImage(image, left, top, right-left, bottom-top,
      (left-sx)/sw*width, (top-sy)/sh*height, (right-left)/sw*width, (bottom-top)/sh*height);
  }
}

export async function exportImage(draft: ImageDraft, kind: ImageKind): Promise<Blob> {
  const canvas = document.createElement("canvas");
  drawCrop(canvas, draft, kind);
  const encode = (quality: number) => new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob && blob.type === "image/webp" ? resolve(blob) : reject(new Error("Este navegador não conseguiu gerar WebP.")), "image/webp", quality);
  });
  const limit = kind === "logo" ? 160_000 : 600_000;
  for (const q of [0.92, 0.84, 0.75, 0.65]) {
    const blob = await encode(q);
    if (blob.size <= limit) return blob;
  }
  throw new Error("A imagem ficou acima do limite. Tente um print mais simples.");
}

// Versioned recipe prepared for a future private original/metadata store. Never persisted publicly.
export function cropRecipe(draft: ImageDraft, kind: ImageKind) {
  return { version: 1, kind, sourceURL: draft.sourceURL, sourceWidth: draft.image.naturalWidth,
    sourceHeight: draft.image.naturalHeight, outputWidth: dimensions[kind][0], outputHeight: dimensions[kind][1],
    zoom: draft.zoom, x: draft.x, y: draft.y, fit: draft.fit ?? "cover" };
}

export function panDraft(draft: ImageDraft, dx: number, dy: number, width: number, height: number, kind: ImageKind = "logo"): ImageDraft {
  const [outputWidth, outputHeight] = dimensions[kind];
  return { ...draft, ...panCrop(draft.image.naturalWidth, draft.image.naturalHeight, outputWidth, outputHeight,
    draft.zoom, draft.x, draft.y, dx, dy, width, height, kind === "mockup" ? draft.fit : "cover") };
}
