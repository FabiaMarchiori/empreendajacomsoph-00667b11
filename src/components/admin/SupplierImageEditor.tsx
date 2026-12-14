import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent, PointerEvent, KeyboardEvent } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Smartphone, ClipboardPaste, Upload, Trash2, Move, ZoomIn, ZoomOut, ScanLine } from "lucide-react";

import { drawCrop, newDraft, cropBounds, centerCrop, panCrop, dimensions } from "./supplier-image-crop";
import type { ImageDraft, ImageKind } from "./supplier-image-crop";
import { SupplierCropModal } from "./SupplierCropModal";
import { loadSavedSupplierImage } from "./supplier-image-source";

export function SupplierImageEditor({ kind, draft, current, onChange, disabled, supplierId, onRemove, loadCurrent }: {
  supplierId: number;
  kind: ImageKind;
  draft: ImageDraft | null;
  current: string | null;
  onChange: (draft: ImageDraft | null) => void;
  disabled: boolean;
  onRemove?: () => void;
  loadCurrent?: (signal: AbortSignal) => Promise<HTMLImageElement>;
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
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState<ImageDraft | null>(null);
  const [editError, setEditError] = useState("");
  const controller = useRef<AbortController | null>(null);
  async function editExisting() {
    if (!current || disabled || reading) return;
    setEditing(true); setEditError(""); setEditDraft(null);
    if (draft) { setEditDraft({ ...draft }); return; }
    const token = ++sequence.current;
    controller.current?.abort();
    controller.current = new AbortController();
    setReading(true);
    try {
      const image = await (loadCurrent ? loadCurrent(controller.current.signal) : loadSavedSupplierImage(supplierId, kind, controller.current.signal));
      if (token === sequence.current) setEditDraft({ ...newDraft(image, kind), sourceURL: current });
    } catch (error) {
      if (token === sequence.current) setEditError(error instanceof Error ? error.message : "Não foi possível abrir a imagem.");
    } finally { if (token === sequence.current) setReading(false); }
  }
  function closeEditor() {
    ++sequence.current; controller.current?.abort(); setReading(false); setEditing(false); setEditDraft(null); setEditError("");
  }
  const title = kind === "logo" ? "Logotipo" : "Mockup do Instagram";
  useEffect(() => { if (draft && canvas.current) drawCrop(canvas.current, draft, kind); }, [draft, kind]);
  useEffect(() => () => { sequence.current++; controller.current?.abort(); }, []);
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
    const { sx, sy, sw, sh } = cropBounds(iw, ih, cropWidth, cropHeight, draft.zoom, draft.x, draft.y, draft.fit);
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
    const bounds = cropBounds(iw, ih, cropWidth, cropHeight, draft.zoom, draft.x, draft.y, draft.fit);
    const position = centerCrop(iw, ih, cropWidth, cropHeight, zoom, bounds.sx+bounds.sw/2, bounds.sy+bounds.sh/2, draft.fit);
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
    const position = panCrop(initial.image.naturalWidth, initial.image.naturalHeight, cropWidth, cropHeight, initial.zoom, initial.x, initial.y, event.clientX-start.startX, event.clientY-start.startY, start.width, start.height, initial.fit);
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
    const step = event.shiftKey ? 16 : 4;
    const directions: Record<string,[number,number]> = { ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step] };
    const delta = directions[event.key];
    if (delta) { event.preventDefault(); const rect = event.currentTarget.getBoundingClientRect(); onChange({ ...draft, ...panCrop(draft.image.naturalWidth,draft.image.naturalHeight,cropWidth,cropHeight,draft.zoom,draft.x,draft.y,delta[0],delta[1],rect.width,rect.height,draft.fit) }); }
    else if (event.key === "+" || event.key === "=" || event.key === "-") { event.preventDefault(); changeZoom(draft.zoom + (event.key === "-" ? -.25 : .25)); }
  }
  function locateCrop(event: PointerEvent<HTMLCanvasElement>) {
    if (!draft || disabled || reading || event.button !== 0 || !event.isPrimary) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const iw = draft.image.naturalWidth, ih = draft.image.naturalHeight;
    onChange({ ...draft, ...centerCrop(iw, ih, cropWidth, cropHeight, draft.zoom, (event.clientX-rect.left)/rect.width*iw, (event.clientY-rect.top)/rect.height*ih, draft.fit) });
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
      if (token === sequence.current) onChange(newDraft(image, kind));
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
  const tone = kind === "logo" ? "turquoise" : "violet";
  return <section className="smw-editor" data-kind={kind} onPaste={paste}>
    <div className="smw-editor-heading"><span><PreviewIcon size={20}/></span><div><h2>{title}</h2><p>{current ? "Cadastrado" : "Pendente"} · {kind === "logo" ? "400 × 400 px" : "720 × 1280 px"}</p></div></div>
    <div className="smw-preview" data-editing={!!draft}>
      {current && <figure><img src={current} alt={title + " atual"} referrerPolicy="no-referrer" className={previewClass}/><figcaption>Imagem atual</figcaption></figure>}
      {draft && <figure className="smw-live-figure"><canvas ref={canvas} aria-label={"Prévia editável de " + title + ". Arraste ou use as setas do teclado."} tabIndex={disabled || reading ? -1 : 0} className={previewClass + " smw-live-crop"} data-dragging={dragging} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={moveWithKeys}/><figcaption className="smw-drag-hint"><Move size={13}/> Arraste dentro da moldura</figcaption></figure>}
      {!current && !draft && <div className="smw-placeholder"><div className="smw-placeholder-shape" data-kind={kind}><PreviewIcon size={30} strokeWidth={1.4}/></div><span>Nenhuma imagem cadastrada</span></div>}
    </div>
    {draft && <fieldset className="smw-controls smw-inline-crop-controls" disabled={disabled || reading}>
      {kind === "mockup" && <div className="smw-fit-options" role="group" aria-label="Enquadramento do mockup">
        <button type="button" aria-pressed={draft.fit === "contain"} onClick={()=>onChange({...draft,fit:"contain",zoom:1,x:50,y:50})}>Encaixar inteiro</button>
        <button type="button" aria-pressed={draft.fit !== "contain"} onClick={()=>onChange({...draft,fit:"cover",zoom:1,x:50,y:0})}>Preencher tela</button>
        <p>{draft.fit === "contain" ? "A imagem inteira fica visível, com margens brancas. Para retirar as margens, escolha Preencher tela." : "Sem margens. Arraste para cima ou para baixo para escolher a parte do perfil."}</p>
      </div>}
      {kind === "mockup" && draft.image.naturalWidth >= draft.image.naturalHeight && <p className="smw-landscape-note">O print está horizontal. Para um perfil legível, prefira uma captura vertical só da área pública do Instagram.</p>}
      <div className="smw-zoom-line"><button type="button" aria-label="Diminuir zoom" disabled={draft.zoom<=1} onClick={()=>changeZoom(draft.zoom-.25)}><ZoomOut size={18}/></button><label><span>Zoom <b>{draft.zoom.toFixed(2)}×</b></span><input aria-label={"Zoom de "+title} type="range" min={1} max={maxZoom} step={0.01} value={draft.zoom} onChange={event=>changeZoom(Number(event.target.value))}/></label><button type="button" aria-label="Aumentar zoom" disabled={draft.zoom>=maxZoom} onClick={()=>changeZoom(draft.zoom+.25)}><ZoomIn size={18}/></button></div>
      <div className="smw-crop-tools"><button type="button" onClick={()=>setShowOverview(value=>!value)} aria-expanded={showOverview}><ScanLine size={14}/> {showOverview?"Ocultar print inteiro":"Localizar no print"}</button><button type="button" onClick={()=>onChange({ ...newDraft(draft.image, kind), sourceURL: draft.sourceURL })}>Reiniciar</button><button type="button" className="smw-discard" onClick={()=>{setShowOverview(false);onChange(null)}}><Trash2 size={13}/> Descartar prévia</button></div>
      {showOverview && <div className="smw-overview"><p>Clique no ponto do print que deseja centralizar.</p><canvas ref={overviewCanvas} onPointerDown={locateCrop} aria-label="Print inteiro com indicação da área recortada"/></div>}
      <p>{kind === "mockup" ? "Se não houver espaço para mover em uma direção, aumente o zoom. A imagem não será esticada." : "Arraste para posicionar. Use o zoom para aproximar."}</p>
    </fieldset>}
    {current && <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" className="smw-edit-existing" disabled={disabled || reading} onClick={()=>void editExisting()}>{kind === "logo" ? "Editar logo" : "Editar mockup"}</button>
      <button type="button" className="inline-flex items-center gap-2 rounded-lg border border-rose-400/50 px-3 py-2 text-xs font-semibold text-rose-200 disabled:opacity-40" disabled={disabled || reading || !onRemove} onClick={onRemove}><Trash2 size={15}/> {kind === "logo" ? "Remover logo" : "Remover mockup"}</button>
    </div>}
    <SupplierCropModal kind={kind} open={editing} draft={editDraft} loading={reading} error={editError} onCancel={closeEditor} onRetry={()=>void editExisting()} onConfirm={value=>{onChange(value);closeEditor();toast.success("Edição aplicada à prévia. Nenhuma alteração foi gravada no cadastro.");}} />
    <div ref={pasteZone} tabIndex={disabled ? -1 : 0} onClick={event => event.currentTarget.focus()} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.files[0]) void load(event.dataTransfer.files[0]); }} className="smw-drop" aria-label={"Colar print de " + title}>
      <ClipboardPaste size={24} strokeWidth={1.6}/>
      <p>{reading ? "Carregando imagem…" : "Cole o print ou selecione um arquivo"}</p>
      <small>{kind === "mockup" ? "Prefira um print vertical do perfil, sem as bordas do navegador." : "Ctrl + V também funciona nesta área"}</small>
      <button type="button" className="sw-action smw-paste-button inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold mr-2 mb-2" data-tone={tone} onClick={event => { event.stopPropagation(); void pasteFromClipboard(); }} disabled={disabled || reading}><ClipboardPaste size={15}/> Colar imagem</button>
      <label className="sw-action smw-upload" data-tone={tone} onClick={event=>event.stopPropagation()}><Upload size={13}/> Selecionar arquivo<input aria-label={"Selecionar arquivo de " + title} type="file" accept="image/png,image/jpeg,image/webp" onChange={fileChange} disabled={disabled || reading}/></label>
    </div>

  </section>;
}
