import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent } from "react";
import { toast } from "sonner";

export type ImageKind = "logo" | "mockup";
export type ImageDraft = { image: HTMLImageElement; zoom: number; x: number; y: number };
export const newDraft = (image: HTMLImageElement): ImageDraft => ({ image, zoom: 1, x: 50, y: 50 });
const dimensions = { logo: [400, 400], mockup: [720, 1280] } as const;

export function cropBounds(iw: number, ih: number, width: number, height: number, zoom: number, x: number, y: number) {
  const scale = Math.max(width / iw, height / ih) * zoom;
  const sw = width / scale, sh = height / scale;
  return { sx: (iw - sw) * x / 100, sy: (ih - sh) * y / 100, sw, sh };
}

function drawCrop(canvas: HTMLCanvasElement, draft: ImageDraft, kind: ImageKind) {
  const [width, height] = dimensions[kind];
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Não foi possível processar a imagem.");
  const { image, zoom, x, y } = draft;
  const { sx, sy, sw, sh } = cropBounds(image.naturalWidth, image.naturalHeight, width, height, zoom, x, y);
  ctx.imageSmoothingQuality = "high";
  if (kind === "logo") {
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, width / 2, 0, Math.PI * 2);
    ctx.clip();
  } else {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height);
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

export function SupplierImageEditor({ kind, draft, current, onChange, disabled }: {
  kind: ImageKind;
  draft: ImageDraft | null;
  current: string | null;
  onChange: (draft: ImageDraft | null) => void;
  disabled: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sequence = useRef(0);
  const [reading, setReading] = useState(false);
  const title = kind === "logo" ? "Logotipo" : "Mockup do Instagram";
  useEffect(() => { if (draft && canvas.current) drawCrop(canvas.current, draft, kind); }, [draft, kind]);
  useEffect(() => () => { sequence.current++; }, []);
  async function load(file: File) {
    if (disabled) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) {
      toast.error("Use PNG, JPG ou WebP de até 12 MB.");
      return;
    }
    const token = ++sequence.current;
    setReading(true);
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      if (image.naturalWidth * image.naturalHeight > 30_000_000) throw new Error("Imagem muito grande.");
      if (token === sequence.current) onChange(newDraft(image));
    } catch { if (token === sequence.current) toast.error("Não foi possível abrir a imagem."); }
    finally { URL.revokeObjectURL(url); if (token === sequence.current) setReading(false); }
  }
  function paste(event: ClipboardEvent<HTMLElement>) {
    if (disabled) return;
    const file = Array.from(event.clipboardData.items).find(item => item.kind === "file" && item.type.startsWith("image/"))?.getAsFile();
    if (file) { event.preventDefault(); void load(file); }
  }
  function fileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void load(file);
    event.target.value = "";
  }
  return <section className="min-w-0 rounded-2xl border border-cyan-900 bg-[#0b2238] p-4 space-y-4" onPaste={paste}>
    <h2 className="text-xl font-bold">{title}</h2>
    <p className="text-sm text-slate-300">{current ? "Imagem cadastrada" : "Sem imagem cadastrada"} · {kind === "logo" ? "400 × 400 px" : "720 × 1280 px"}</p>
    <div className="flex flex-wrap gap-4 items-start justify-center">
      {current && <div className="text-center text-xs text-slate-300 space-y-2"><p>Atual</p><img src={current} alt={title + " atual"} referrerPolicy="no-referrer" className={kind === "logo" ? "w-24 h-24 object-contain rounded-full bg-white" : "w-28 h-48 object-contain rounded-lg bg-white"} /></div>}
      {draft && <div className="text-center text-xs text-slate-300 space-y-2"><p>Nova prévia</p><canvas ref={canvas} aria-label={"Prévia de " + title} className={kind === "logo" ? "w-36 h-36 rounded-full bg-[#041326]" : "w-36 h-64 rounded-xl border-4 border-slate-600 bg-white"} /></div>}
    </div>
    <div tabIndex={disabled ? -1 : 0} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.files[0]) void load(event.dataTransfer.files[0]); }} className="rounded-xl border border-dashed border-cyan-500 p-4 text-center focus:outline focus:outline-cyan-300">
      <p className="font-semibold">Clique aqui e cole o print (Ctrl + V)</p>
      <p className="text-xs text-slate-300 my-2">Ou arraste uma imagem. Selecione somente conteúdo público do perfil.</p>
      <label className="block cursor-pointer text-sm text-cyan-200 underline">Selecionar arquivo<input className="block mx-auto mt-2 max-w-full text-xs" type="file" accept="image/png,image/jpeg,image/webp" onChange={fileChange} disabled={disabled || reading} /></label>
    </div>
    {draft && <fieldset className="space-y-2" disabled={disabled || reading}>
      {([{ label: "Zoom", key: "zoom", min: 1, max: 5, step: 0.01 }, { label: "Posição horizontal", key: "x", min: 0, max: 100, step: 1 }, { label: "Posição vertical", key: "y", min: 0, max: 100, step: 1 }] as const).map(control => <label key={control.key} className="block text-sm">{control.label}<input className="block w-full accent-cyan-400" type="range" min={control.min} max={control.max} step={control.step} value={draft[control.key]} onChange={event => onChange({ ...draft, [control.key]: Number(event.target.value) })} /></label>)}
      <p className="text-xs text-slate-300">Confira o recorte, a legibilidade e se não há mensagens ou dados pessoais no print.</p>
      <button type="button" className="text-cyan-200 underline text-sm" onClick={() => onChange(null)}>Descartar nova imagem</button>
    </fieldset>}
  </section>;
}
