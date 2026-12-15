import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { ClipboardEvent, ChangeEvent } from "react";
import { toast } from "sonner";
import { Image as ImageIcon, Smartphone, ClipboardPaste, Upload, Trash2 } from "lucide-react";

import { drawCrop, newDraft, dimensions } from "./supplier-image-crop";
import type { ImageDraft, ImageKind } from "./supplier-image-crop";
import { SupplierInlineCrop } from "./SupplierInlineCrop";
import { loadSavedSupplierImage } from "./supplier-image-source";

export type SupplierImageEditorHandle = { openCrop: (draft: ImageDraft) => void };

export const SupplierImageEditor = forwardRef<SupplierImageEditorHandle, {
  supplierId: number;
  kind: ImageKind;
  draft: ImageDraft | null;
  current: string | null;
  onChange: (draft: ImageDraft | null) => void;
  onCropActivity: (kind: ImageKind, active: boolean) => void;
  disabled: boolean;
  onRemove?: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
  loadCurrent?: (signal: AbortSignal) => Promise<HTMLImageElement>;
}>(function SupplierImageEditor({ kind, draft, current, onChange, onCropActivity, disabled, supplierId, onRemove, onSave, saveDisabled, loadCurrent }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pasteZone = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const [reading, setReading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState<ImageDraft | null>(null);
  const [editError, setEditError] = useState("");
  const controller = useRef<AbortController | null>(null);
  function openCrop(value: ImageDraft) {
    setEditError("");
    setEditDraft(value);
    setEditing(true);
  }
  useImperativeHandle(ref, () => ({ openCrop }));
  const cropActive = editing || reading;
  useEffect(() => {
    onCropActivity(kind, cropActive);
    return () => onCropActivity(kind, false);
  }, [cropActive, kind, onCropActivity]);

  async function editExisting() {
    if (disabled || reading) return;
    if (draft) { openCrop(draft); return; }
    if (!current) return;
    setEditing(true); setEditError(""); setEditDraft(null);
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
      if (token === sequence.current) openCrop(newDraft(image, kind));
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
  const [width, height] = dimensions[kind];
  const status = editing ? "Ajuste o recorte no card" : draft ? "Recorte confirmado · falta salvar" : current ? "Imagem cadastrada" : "Pendente";
  return <section className="smw-editor" data-kind={kind} onPaste={paste}>
    <div className="smw-editor-heading">
      <span><PreviewIcon size={20}/></span>
      <div><h2>{title}</h2><p role="status">{status} · {width} × {height} px</p></div>
    </div>
    {editing ? <SupplierInlineCrop kind={kind} draft={editDraft} loading={reading} disabled={disabled} error={editError}
      onCancel={closeEditor} onRetry={() => void editExisting()} onConfirm={value => {
        onChange(value); closeEditor();
      }}/> : <div className="smw-preview" data-editing={Boolean(draft)}>
      {current && <figure><img src={current} alt={title + " atual"} referrerPolicy="no-referrer" className={previewClass}/><figcaption>Imagem atual</figcaption></figure>}
      {draft && <figure><canvas ref={canvas} aria-label={"Recorte confirmado de " + title} className={previewClass}/><figcaption>Prévia a salvar</figcaption></figure>}
      {!current && !draft && <div className="smw-placeholder"><div className="smw-placeholder-shape" data-kind={kind}><PreviewIcon size={30} strokeWidth={1.4}/></div><span>Nenhuma imagem cadastrada</span></div>}
    </div>}
    {!editing && (current || draft) && <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" className="smw-edit-existing sw-action" data-tone="blue" disabled={disabled || reading} onClick={() => void editExisting()}>{kind === "logo" ? "Editar logo" : "Editar mockup"}</button>
      {draft && <button type="button" className="smw-image-remove sw-action" data-tone="coral" disabled={disabled || reading} onClick={() => onChange(null)}><Trash2 size={15}/> Descartar prévia</button>}
      {current && !draft && <button type="button" className="smw-image-remove sw-action" data-tone="coral" disabled={disabled || reading || !onRemove} onClick={onRemove}><Trash2 size={15}/> {kind === "logo" ? "Remover logo" : "Remover mockup"}</button>}
    </div>}
    <div ref={pasteZone} tabIndex={disabled ? -1 : 0} onClick={event => event.currentTarget.focus()} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (event.dataTransfer.files[0]) void load(event.dataTransfer.files[0]); }} className="smw-drop" aria-label={"Colar print de " + title}>
      <ClipboardPaste size={24} strokeWidth={1.6}/>
      <p>{reading ? "Carregando imagem…" : "Cole o print ou selecione um arquivo"}</p>
      <small>{kind === "mockup" ? "Prefira um print vertical do perfil, sem as bordas do navegador." : "Ctrl + V também funciona nesta área"}</small>
      <button type="button" className="sw-action smw-paste-button inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold mr-2 mb-2" data-tone={tone} onClick={event => { event.stopPropagation(); void pasteFromClipboard(); }} disabled={disabled || reading}><ClipboardPaste size={15}/> Colar imagem</button>
      <label className="sw-action smw-upload" data-tone={tone} onClick={event=>event.stopPropagation()}><Upload size={13}/> Selecionar arquivo<input aria-label={"Selecionar arquivo de " + title} type="file" accept="image/png,image/jpeg,image/webp" onChange={fileChange} disabled={disabled || reading}/></label>
    </div>
    <div className="sw-line smw-image-action">
      <button type="button" className="sw-action" data-tone="emerald"
        disabled={!draft || cropActive || disabled || saveDisabled} onClick={onSave}>
        {kind === "logo" ? "Salvar logo" : "Salvar mockup"}
      </button>
    </div>
  </section>;
});
