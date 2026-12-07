import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent, PointerEvent, KeyboardEvent } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Smartphone, ClipboardPaste, Upload, Trash2, Move, ZoomIn, ZoomOut, ScanLine } from "lucide-react";

export type ImageKind = "logo" | "mockup";
export type ImageDraft = { image: HTMLImageElement; zoom: number; x: number; y: number };
export const newDraft = (image: HTMLImageElement): ImageDraft => ({ image, zoom: 1, x: 50, y: 50 });
const dimensions = { logo: [400, 400], mockup: [720, 1280] } as const;

export function cropBounds(iw: number, ih: number, width: number, height: number, zoom: number, x: number, y: number) {
  const scale = Math.max(width / iw, height / ih) * zoom;
  const sw = width / scale, sh = height / scale;
  return { sx: (iw - sw) * x / 100, sy: (ih - sh) * y / 100, sw, sh };
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, value));

export function panCrop(iw: number, ih: number, width: number, height: number, zoom: number, x: number, y: number, dx: number, dy: number, displayWidth: number, displayHeight: number) {
  const { sx, sy, sw, sh } = cropBounds(iw, ih, width, height, zoom, x, y);
  const maxX = Math.max(0, iw - sw), maxY = Math.max(0, ih - sh);
  return {
    x: maxX > 0.0001 ? clampPercent((sx - dx / Math.max(1, displayWidth) * sw) / maxX * 100) : x,
    y: maxY > 0.0001 ? clampPercent((sy - dy / Math.max(1, displayHeight) * sh) / maxY * 100) : y,
  };
}
export function centerCrop(iw: number, ih: number, width: number, height: number, zoom: number, cx: number, cy: number) {
  const { sw, sh } = cropBounds(iw, ih, width, height, zoom, 50, 50);
  return {
    x: iw-sw > 0.0001 ? clampPercent((cx-sw/2)/(iw-sw)*100) : 50,
    y: ih-sh > 0.0001 ? clampPercent((cy-sh/2)/(ih-sh)*100) : 50,
  };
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
  const overviewCanvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; startX: number; startY: number; draft: ImageDraft; width: number; height: number } | null>(null);
  const [showOverview, setShowOverview] = useState(false);
  const [dragging, setDragging] = useState(false);
  const maxZoom = kind === "logo" ? 20 : 10;
  const [cropWidth, cropHeight] = dimensions[kind];
  const sequence = useRef(0);
  const [reading, setReading] = useState(false);
  const title = kind === "logo" ? "Logotipo" : "Mockup do Instagram";
  useEffect(() => { if (draft && canvas.current) drawCrop(canvas.current, draft, kind); }, [draft, kind]);
  useEffect(() => () => { sequence.current++; }, []);
  useEffect(() => {
    if (!draft || !showOverview || !overviewCanvas.current) return;
    const target = overviewCanvas.current;
    const iw = draft.image.naturalWidth, ih = draft.image.naturalHeight;
    const scale = Math.min(640 / iw, 260 / ih, 1);
    target.width = Math.max(1, Math.round(iw * scale));
    target.height = Math.max(1, Math.round(ih * scale));
    const ctx = target.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(draft.image, 0, 0, target.width, target.height);
    const { sx, sy, sw, sh } = cropBounds(iw, ih, cropWidth, cropHeight, draft.zoom, draft.x, draft.y);
    const rx = sx / iw * target.width, ry = sy / ih * target.height, rw = sw / iw * target.width, rh = sh / ih * target.height;
    ctx.fillStyle = "rgba(0,0,0,.42)";
    ctx.fillRect(0, 0, target.width, target.height);
    ctx.save();
    ctx.beginPath();
    if (kind === "logo") ctx.ellipse(rx+rw/2, ry+rh/2, rw/2, rh/2, 0, 0, Math.PI*2);
    else ctx.rect(rx, ry, rw, rh);
    ctx.clip();
    ctx.drawImage(draft.image, 0, 0, target.width, target.height);
    ctx.restore();
    ctx.strokeStyle = "#00eaff"; ctx.lineWidth = 2;
    ctx.beginPath();
    if (kind === "logo") ctx.ellipse(rx+rw/2, ry+rh/2, rw/2, rh/2, 0, 0, Math.PI*2);
    else ctx.rect(rx, ry, rw, rh);
    ctx.stroke();
  }, [draft, showOverview, cropWidth, cropHeight, kind]);

  function changeZoom(value: number) {
    if (!draft || disabled || reading) return;
    const zoom = Math.max(1, Math.min(maxZoom, value));
    const iw = draft.image.naturalWidth, ih = draft.image.naturalHeight;
    const bounds = cropBounds(iw, ih, cropWidth, cropHeight, draft.zoom, draft.x, draft.y);
    const position = centerCrop(iw, ih, cropWidth, cropHeight, zoom, bounds.sx+bounds.sw/2, bounds.sy+bounds.sh/2);
    onChange({ ...draft, zoom, ...position });
  }
  function startDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (!draft || disabled || reading || !event.isPrimary || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: event.pointerId, startX: event.clientX, startY: event.clientY, draft, width: rect.width, height: rect.height };
    setDragging(true);
  }
  function moveDrag(event: PointerEvent<HTMLCanvasElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || disabled || reading) return;
    const initial = start.draft;
    const position = panCrop(initial.image.naturalWidth, initial.image.naturalHeight, cropWidth, cropHeight, initial.zoom, initial.x, initial.y, event.clientX-start.startX, event.clientY-start.startY, start.width, start.height);
    onChange({ ...initial, ...position });
  }
  function endDrag(event: PointerEvent<HTMLCanvasElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function moveWithKeys(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!draft || disabled || reading) return;
    const step = event.shiftKey ? 8 : 2;
    const directions: Record<string,[number,number]> = { ArrowLeft:[step,0], ArrowRight:[-step,0], ArrowUp:[0,step], ArrowDown:[0,-step] };
    const delta = directions[event.key];
    if (delta) { event.preventDefault(); onChange({ ...draft, x:clampPercent(draft.x+delta[0]), y:clampPercent(draft.y+delta[1]) }); }
    else if (event.key === "+" || event.key === "=" || event.key === "-") { event.preventDefault(); changeZoom(draft.zoom + (event.key === "-" ? -.25 : .25)); }
  }
  function locateCrop(event: PointerEvent<HTMLCanvasElement>) {
    if (!draft || disabled || reading || event.button !== 0 || !event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const iw = draft.image.naturalWidth, ih = draft.image.naturalHeight;
    onChange({ ...draft, ...centerCrop(iw, ih, cropWidth, cropHeight, draft.zoom, (event.clientX-rect.left)/rect.width*iw, (event.clientY-rect.top)/rect.height*ih) });
  }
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
    <div className="smw-preview" data-editing={!!draft}>
      {current && <figure><img src={current} alt={title + " atual"} referrerPolicy="no-referrer" className={previewClass}/><figcaption>Imagem atual</figcaption></figure>}
      {draft && <figure className="smw-live-figure"><canvas ref={canvas} aria-label={"Prévia editável de " + title + ". Arraste ou use as setas do teclado."} tabIndex={disabled || reading ? -1 : 0} className={previewClass + " smw-live-crop"} data-dragging={dragging} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={moveWithKeys}/><figcaption className="smw-drag-hint"><Move size={13}/> Arraste dentro da moldura</figcaption></figure>}
      {!current && !draft && <div className="smw-placeholder"><div className="smw-placeholder-shape" data-kind={kind}><PreviewIcon size={30} strokeWidth={1.4}/></div><span>Nenhuma imagem cadastrada</span></div>}
    </div>
    {draft && <fieldset className="smw-controls smw-inline-crop-controls" disabled={disabled || reading}>
      <div className="smw-zoom-line"><button type="button" aria-label="Diminuir zoom" disabled={draft.zoom<=1} onClick={()=>changeZoom(draft.zoom-.25)}><ZoomOut size={18}/></button><label><span>Zoom <b>{draft.zoom.toFixed(2)}×</b></span><input aria-label={"Zoom de "+title} type="range" min={1} max={maxZoom} step={0.01} value={draft.zoom} onChange={event=>changeZoom(Number(event.target.value))}/></label><button type="button" aria-label="Aumentar zoom" disabled={draft.zoom>=maxZoom} onClick={()=>changeZoom(draft.zoom+.25)}><ZoomIn size={18}/></button></div>
      <div className="smw-crop-tools"><button type="button" onClick={()=>setShowOverview(value=>!value)} aria-expanded={showOverview}><ScanLine size={14}/> {showOverview?"Ocultar print inteiro":"Localizar no print"}</button><button type="button" onClick={()=>onChange(newDraft(draft.image))}>Reiniciar</button><button type="button" className="smw-discard" onClick={()=>{setShowOverview(false);onChange(null)}}><Trash2 size={13}/> Descartar</button></div>
      {showOverview && <div className="smw-overview"><p>Clique no ponto do print que deseja centralizar.</p><canvas ref={overviewCanvas} onPointerDown={locateCrop} aria-label="Print inteiro com indicação da área recortada"/></div>}
      <p>Arraste para posicionar. Use o zoom para aproximar.</p>
    </fieldset>}
    <div ref={pasteZone} tabIndex={disabled ? -1 : 0} onClick={event => event.currentTarget.focus()} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.files[0]) void load(event.dataTransfer.files[0]); }} className="smw-drop" aria-label={"Colar print de " + title}>
      <ClipboardPaste size={24} strokeWidth={1.6}/>
      <p>{reading ? "Carregando imagem…" : "Cole o print ou selecione um arquivo"}</p>
      <small>Ctrl + V também funciona nesta área</small>
      <button type="button" className="smw-paste-button inline-flex items-center gap-2 rounded-lg bg-[#E0F2F9] px-3 py-2 text-[#0B3045] text-xs font-semibold mr-2 mb-2 disabled:opacity-50" onClick={event => { event.stopPropagation(); void pasteFromClipboard(); }} disabled={disabled || reading}><ClipboardPaste size={15}/> Colar imagem</button>
      <label onClick={event=>event.stopPropagation()}><Upload size={13}/> Selecionar arquivo<input aria-label={"Selecionar arquivo de " + title} type="file" accept="image/png,image/jpeg,image/webp" onChange={fileChange} disabled={disabled || reading}/></label>
    </div>

  </section>;
}
