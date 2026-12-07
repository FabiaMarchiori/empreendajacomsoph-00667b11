import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Smartphone, ClipboardPaste, Upload, Trash2 } from "lucide-react";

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
  const pasteZone = useRef<HTMLDivElement>(null);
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
      const image = new window.Image();
      image.src = url;
      // Wait for the browser image decoder; never use the similarly named Lucide icon.
      await image.decode();
      if (!image.naturalWidth || !image.naturalHeight) throw new Error("Imagem sem dimensões válidas.");
      if (image.naturalWidth * image.naturalHeight > 30_000_000) throw new Error("Imagem muito grande.");
      if (token === sequence.current) onChange(newDraft(image));
    } catch { if (token === sequence.current) toast.error("Não foi possível abrir a imagem."); }
    finally { URL.revokeObjectURL(url); if (token === sequence.current) setReading(false); }
  }
  function paste(event: ClipboardEvent<HTMLElement>) {
    if (disabled || reading) return;
    const file = Array.from(event.clipboardData.items).find(item => item.kind === "file" && item.type.startsWith("image/"))?.getAsFile()
      ?? Array.from(event.clipboardData.files).find(item => item.type.startsWith("image/"));
    if (file) { event.preventDefault(); void load(file); }
    else { toast.info("Copie uma captura de tela ou imagem antes de colar."); }
  }
  async function pasteFromClipboard() {
    if (disabled || reading) return;
    if (!navigator.clipboard?.read) {
      pasteZone.current?.focus();
      toast.info("Seu navegador precisa do atalho Ctrl + V. Cole aqui ou selecione um arquivo.");
      return;
    }
    const token = ++sequence.current;
    setReading(true);
    try {
      const items = await navigator.clipboard.read();
      if (token !== sequence.current) return;
      for (const item of items) {
        const mime = ["image/png", "image/jpeg", "image/webp"].find(type => item.types.includes(type));
        if (!mime) continue;
        const blob = await item.getType(mime);
        if (token !== sequence.current) return;
        await load(new File([blob], "captura." + (mime === "image/jpeg" ? "jpg" : mime.split("/")[1]), { type: mime }));
        return;
      }
      pasteZone.current?.focus();
      toast.info("Nenhuma imagem encontrada. Faça o print e tente novamente.");
    } catch {
      if (token === sequence.current) {
        pasteZone.current?.focus();
        toast.info("A leitura da área de transferência não foi autorizada. Use Ctrl + V ou selecione um arquivo.");
      }
    } finally { if (token === sequence.current) setReading(false); }
  }
  function fileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) void load(file);
    event.target.value = "";
  }
  const PreviewIcon = kind === "logo" ? ImageIcon : Smartphone;
  const previewClass = kind === "logo" ? "smw-logo" : "smw-phone";
  return <section className="smw-editor" onPaste={paste}>
    <div className="smw-editor-heading"><span><PreviewIcon size={20}/></span><div><h2>{title}</h2><p>{current ? "Cadastrado" : "Pendente"} · {kind === "logo" ? "400 × 400 px" : "720 × 1280 px"}</p></div></div>
    <div className="smw-preview">
      {current && <figure><img src={current} alt={title + " atual"} referrerPolicy="no-referrer" className={previewClass}/><figcaption>Imagem atual</figcaption></figure>}
      {draft && <figure><canvas ref={canvas} aria-label={"Prévia de " + title} className={previewClass}/><figcaption>Nova prévia</figcaption></figure>}
      {!current && !draft && <div className="smw-placeholder"><div className="smw-placeholder-shape" data-kind={kind}><PreviewIcon size={30} strokeWidth={1.4}/></div><span>Nenhuma imagem cadastrada</span></div>}
    </div>
    <div ref={pasteZone} tabIndex={disabled ? -1 : 0} onClick={event => event.currentTarget.focus()} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.files[0]) void load(event.dataTransfer.files[0]); }} className="smw-drop" aria-label={"Colar print de " + title}>
      <ClipboardPaste size={24} strokeWidth={1.6}/>
      <p>{reading ? "Carregando imagem…" : "Cole o print ou selecione um arquivo"}</p>
      <small>Ctrl + V também funciona nesta área</small>
      <button type="button" className="smw-paste-button inline-flex items-center gap-2 rounded-lg bg-[#E0F2F9] px-3 py-2 text-[#0B3045] text-xs font-semibold mr-2 mb-2 disabled:opacity-50" onClick={event => { event.stopPropagation(); void pasteFromClipboard(); }} disabled={disabled || reading}><ClipboardPaste size={15}/> Colar imagem</button>
      <label onClick={event=>event.stopPropagation()}><Upload size={13}/> Selecionar arquivo<input aria-label={"Selecionar arquivo de " + title} type="file" accept="image/png,image/jpeg,image/webp" onChange={fileChange} disabled={disabled || reading}/></label>
    </div>
    {draft && <fieldset className="smw-controls" disabled={disabled || reading}>
      {([{ label: "Zoom", key: "zoom", min: 1, max: 5, step: 0.01 }, { label: "Posição horizontal", key: "x", min: 0, max: 100, step: 1 }, { label: "Posição vertical", key: "y", min: 0, max: 100, step: 1 }] as const).map(control => <label key={control.key}><span>{control.label}<b>{control.key==="zoom"?draft.zoom.toFixed(2)+"×":Math.round(draft[control.key])+"%"}</b></span><input type="range" min={control.min} max={control.max} step={control.step} value={draft[control.key]} onChange={event => onChange({ ...draft, [control.key]: Number(event.target.value) })}/></label>)}
      <p>Confira a nitidez e remova dados pessoais do print.</p>
      <div className="flex flex-wrap gap-3"><button type="button" className="text-xs text-cyan-200 underline" onClick={()=>onChange(newDraft(draft.image))}>Reiniciar recorte</button><button type="button" className="inline-flex items-center gap-1 text-xs text-rose-200" onClick={() => onChange(null)}><Trash2 size={12}/> Descartar</button></div>
    </fieldset>}
  </section>;
}
