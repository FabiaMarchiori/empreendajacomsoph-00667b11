import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Minus, Plus, RotateCcw, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { drawCrop, exportImage, newDraft, panDraft, cropBounds, centerCrop, dimensions, type ImageDraft, type ImageKind } from "./supplier-image-crop";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function SupplierCropModal({ kind, open, draft, loading, error, onCancel, onRetry, onConfirm }: {
  kind: ImageKind; open: boolean; draft: ImageDraft | null; loading: boolean; error: string;
  onCancel: () => void; onRetry: () => void; onConfirm: (draft: ImageDraft) => void;
}) {
  const [value, setValue] = useState<ImageDraft | null>(null);
  const [processing, setProcessing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const alive = useRef(false);
  useEffect(()=>{ alive.current = open; setValue(draft ? {...draft} : null); setSaveError(""); setProcessing(false); drag.current=null; return ()=>{alive.current=false;}; },[draft,open]);
  useEffect(()=>{if(value && canvas.current) drawCrop(canvas.current,value,kind);},[value,kind]);
  const maxZoom = kind === "logo" ? 20 : 10;
  const title = kind === "logo" ? "Editar logo" : "Editar mockup";
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current || drag.current.id !== event.pointerId || processing) return;
    const previous=drag.current; drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};
    const rect=event.currentTarget.getBoundingClientRect();
    setValue(current=>current ? panDraft(current,event.clientX-previous.x,event.clientY-previous.y,rect.width,rect.height,kind) : null);
  }
  async function apply() {
    if(!value || processing) return;
    setProcessing(true); setSaveError("");
    try { await exportImage(value,kind); if(alive.current) onConfirm(value); }
    catch(error) { if(alive.current) setSaveError(error instanceof Error ? error.message : "Não foi possível processar a imagem."); }
    finally { if(alive.current) setProcessing(false); }
  }
  function update(key: "zoom"|"x"|"y", number: number) {
    setValue(current=>{
      if (!current) return null;
      if (key !== "zoom") return {...current,[key]:number};
      const [width,height] = dimensions[kind];
      const iw=current.image.naturalWidth, ih=current.image.naturalHeight;
      const bounds=cropBounds(iw,ih,width,height,current.zoom,current.x,current.y,current.fit);
      const zoom=clamp(number,1,maxZoom);
      return {...current,zoom,...centerCrop(iw,ih,width,height,zoom,bounds.sx+bounds.sw/2,bounds.sy+bounds.sh/2,current.fit)};
    });
  }
  return <Dialog open={open} onOpenChange={next=>{if(!next && !processing)onCancel();}}>
    <DialogContent className="smw-crop-modal" onInteractOutside={event=>{if(processing)event.preventDefault();}} onEscapeKeyDown={event=>{if(processing)event.preventDefault();}}>
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>Arraste a imagem e ajuste o zoom para conferir o enquadramento final.</DialogDescription>
      <p className="smw-crop-validation">Modo de validação: salvar aplica apenas à prévia. O cadastro e o arquivo anterior permanecem intactos.</p>
      {loading && <p role="status" className="smw-crop-loading"><Loader2 className="animate-spin" size={22}/> Carregando imagem cadastrada…</p>}
      {error && <div role="alert"><p>{error}</p><button type="button" className="smw-edit-existing" onClick={onRetry}>Tentar novamente</button></div>}
      {value && <>
        <div className="smw-crop-stage" data-kind={kind}>
          <canvas ref={canvas} aria-label={kind === "logo" ? "Prévia circular da logo" : "Prévia vertical do mockup"}
            onPointerDown={event=>{if(processing)return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};}}
            onPointerMove={move} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}} />
        </div>
        <fieldset className="smw-controls" disabled={processing}>
          {kind === "mockup" && <div className="smw-fit-options" role="group" aria-label="Enquadramento do mockup">
            <button type="button" aria-pressed={value.fit === "contain"} onClick={()=>setValue({...value,fit:"contain",zoom:1,x:50,y:50})}>Encaixar inteiro</button>
            <button type="button" aria-pressed={value.fit !== "contain"} onClick={()=>setValue({...value,fit:"cover",zoom:1,x:50,y:50})}>Preencher tela</button>
          </div>}
          <div className="smw-crop-zoom">
            <button type="button" aria-label="Diminuir zoom" disabled={value.zoom<=1} onClick={()=>update("zoom",clamp(value.zoom-.1,1,maxZoom))}><Minus size={18}/></button>
            <label><span>Zoom <b>{value.zoom.toFixed(2)}×</b></span><input aria-label="Zoom da edição" type="range" min="1" max={maxZoom} step=".01" value={value.zoom} onChange={event=>update("zoom",Number(event.target.value))}/></label>
            <button type="button" aria-label="Aumentar zoom" disabled={value.zoom>=maxZoom} onClick={()=>update("zoom",clamp(value.zoom+.1,1,maxZoom))}><Plus size={18}/></button>
          </div>
          {([['x','Posição horizontal'],['y','Posição vertical']] as const).map(([key,label])=><label key={key}><span>{label}<b>{Math.round(value[key])}%</b></span><input aria-label={label+" da edição"} type="range" min="0" max="100" step="1" value={value[key]} onChange={event=>update(key,Number(event.target.value))}/></label>)}
          <button type="button" className="smw-crop-reset" onClick={()=>setValue({...newDraft(value.image,kind),sourceURL:value.sourceURL})}><RotateCcw size={14}/> Reiniciar enquadramento</button>
        </fieldset>
      </>}
      {saveError && <p role="alert">{saveError}</p>}
      <div className="smw-crop-actions"><button type="button" disabled={processing} onClick={onCancel}>Cancelar</button><button type="button" disabled={!value || loading || processing || !!error} onClick={()=>void apply()}>{processing ? "Processando…" : "Salvar edição"}</button></div>
    </DialogContent>
  </Dialog>;
}
