import { useEffect, useRef, useState, type PointerEvent, type KeyboardEvent } from "react";
import { Minus, Plus, RotateCcw, Loader2 } from "lucide-react";
import { drawCrop, exportImage, newDraft, panDraft, cropBounds, centerCrop, dimensions, type ImageDraft, type ImageKind } from "./supplier-image-crop";

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function SupplierInlineCrop({ kind, draft, loading, disabled, error, onCancel, onRetry, onConfirm }: {
  kind: ImageKind; draft: ImageDraft | null; loading: boolean; disabled: boolean; error: string;
  onCancel: () => void; onRetry: () => void; onConfirm: (draft: ImageDraft) => void;
}) {
  const [value, setValue] = useState<ImageDraft | null>(null);
  const [processing, setProcessing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showOverview, setShowOverview] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overview = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const validation = useRef<{ active: boolean } | null>(null);
  useEffect(() => {
    const session = { active: true };
    validation.current = session;
    setValue(draft ? { ...draft } : null);
    setSaveError("");
    setProcessing(false);
    drag.current = null;
    return () => { session.active = false; };
  }, [draft]);
  useEffect(()=>{if(value && canvas.current) drawCrop(canvas.current,value,kind);},[value,kind]);
  useEffect(() => {
    if (!value || !showOverview || !overview.current) return;
    const target = overview.current;
    const iw = value.image.naturalWidth, ih = value.image.naturalHeight;
    const scale = Math.min(640 / iw, 260 / ih, 1);
    target.width = Math.max(1, Math.round(iw * scale));
    target.height = Math.max(1, Math.round(ih * scale));
    const ctx = target.getContext("2d");
    if (!ctx) return;
    const [width, height] = dimensions[kind];
    const { sx, sy, sw, sh } = cropBounds(iw, ih, width, height, value.zoom, value.x, value.y, value.fit);
    const rx = sx / iw * target.width, ry = sy / ih * target.height;
    const rw = sw / iw * target.width, rh = sh / ih * target.height;
    ctx.drawImage(value.image, 0, 0, target.width, target.height);
    ctx.strokeStyle = "#f2d9c4";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (kind === "logo") ctx.ellipse(rx + rw/2, ry + rh/2, rw/2, rh/2, 0, 0, Math.PI * 2);
    else ctx.rect(rx, ry, rw, rh);
    ctx.stroke();
  }, [kind, showOverview, value]);
  const maxZoom = kind === "logo" ? 20 : 10;
  const locked = disabled || loading || processing;
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current || drag.current.id !== event.pointerId || locked) return;
    const previous=drag.current; drag.current={id:event.pointerId,x:event.clientX,y:event.clientY};
    const rect=event.currentTarget.getBoundingClientRect();
    setValue(current=>current ? panDraft(current,event.clientX-previous.x,event.clientY-previous.y,rect.width,rect.height,kind) : null);
  }
  async function apply() {
    const session = validation.current;
    if (!value || locked || !session?.active) return;
    setProcessing(true);
    setSaveError("");
    try {
      await exportImage(value, kind);
      if (session.active) onConfirm(value);
    } catch (error) {
      if (session.active) {
        setSaveError(error instanceof Error ? error.message : "Não foi possível processar a imagem.");
      }
    } finally {
      if (session.active) setProcessing(false);
    }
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
  function locate(event: PointerEvent<HTMLCanvasElement>) {
    if (locked || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const [width, height] = dimensions[kind];
    setValue(current => {
      if (!current) return null;
      const iw = current.image.naturalWidth, ih = current.image.naturalHeight;
      return { ...current, ...centerCrop(iw, ih, width, height, current.zoom,
        (event.clientX - rect.left) / rect.width * iw,
        (event.clientY - rect.top) / rect.height * ih, current.fit) };
    });
  }
  function moveWithKeys(event: KeyboardEvent<HTMLCanvasElement>) {
    if (!value || locked) return;
    const step = event.shiftKey ? 16 : 4;
    const offsets = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const offset = offsets[event.key as keyof typeof offsets];
    if (offset) {
      event.preventDefault();
      const rect = event.currentTarget.getBoundingClientRect();
      setValue(current => current && panDraft(current, offset[0], offset[1], rect.width, rect.height, kind));
    } else if (["+", "=", "-"].includes(event.key)) {
      event.preventDefault();
      update("zoom", value.zoom + (event.key === "-" ? -.25 : .25));
    }
  }

  return <div className="smw-inline-crop" role="group" aria-label={kind === "logo" ? "Ajustar recorte do logotipo" : "Ajustar recorte do mockup"}>
    {loading && <p role="status" className="smw-crop-loading"><Loader2 className="animate-spin" size={22}/> Carregando imagem cadastrada…</p>}
    {error && <div role="alert"><p>{error}</p><button type="button" className="smw-edit-existing sw-action" data-tone="blue" disabled={locked} onClick={onRetry}>Tentar novamente</button></div>}
    {value && <div className="smw-crop-workbench">
      <div className="smw-crop-stage" data-kind={kind}>
        <canvas ref={canvas} tabIndex={locked ? -1 : 0} aria-label={kind === "logo" ? "Prévia circular da logo" : "Prévia vertical do mockup"}
          onKeyDown={moveWithKeys}
          onPointerDown={event => {
            if (locked || event.button !== 0) return;
            event.currentTarget.focus({ preventScroll: true });
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerMove={move} onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}/>
      </div>
      <fieldset className="smw-controls" disabled={locked}>
        {kind === "mockup" && <div className="smw-fit-options" role="group" aria-label="Enquadramento do mockup">
          <button type="button" className="sw-action" data-tone="violet" aria-pressed={value.fit === "contain"} onClick={()=>setValue({...value,fit:"contain",zoom:1,x:50,y:50})}>Encaixar inteiro</button>
          <button type="button" className="sw-action" data-tone="violet" aria-pressed={value.fit !== "contain"} onClick={()=>setValue({...value,fit:"cover",zoom:1,x:50,y:50})}>Preencher tela</button>
        </div>}
        <div className="smw-crop-zoom">
          <button type="button" className="sw-action" data-tone="blue" aria-label="Diminuir zoom" disabled={value.zoom<=1} onClick={()=>update("zoom",clamp(value.zoom-.1,1,maxZoom))}><Minus size={18}/></button>
          <label><span>Zoom <b>{value.zoom.toFixed(2)}×</b></span><input aria-label="Zoom da edição" type="range" min="1" max={maxZoom} step=".01" value={value.zoom} onChange={event=>update("zoom",Number(event.target.value))}/></label>
          <button type="button" className="sw-action" data-tone="blue" aria-label="Aumentar zoom" disabled={value.zoom>=maxZoom} onClick={()=>update("zoom",clamp(value.zoom+.1,1,maxZoom))}><Plus size={18}/></button>
        </div>
        {([['x','Posição horizontal'],['y','Posição vertical']] as const).map(([key,label])=><label key={key}><span>{label}<b>{Math.round(value[key])}%</b></span><input aria-label={label+" da edição"} type="range" min="0" max="100" step="1" value={value[key]} onChange={event=>update(key,Number(event.target.value))}/></label>)}
        <button type="button" className="smw-crop-reset sw-action" data-tone="turquoise" onClick={()=>setValue({...newDraft(value.image,kind),sourceURL:value.sourceURL})}><RotateCcw size={14}/> Reiniciar enquadramento</button>
        <button type="button" className="smw-crop-reset sw-action" data-tone="turquoise" aria-expanded={showOverview} onClick={() => setShowOverview(current => !current)}>{showOverview ? "Ocultar print inteiro" : "Localizar no print"}</button>
        {showOverview && <div className="smw-overview"><p>Clique no ponto do print que deseja centralizar.</p>
          <canvas ref={overview} onPointerDown={locate} aria-label="Print inteiro com indicação da área recortada"/>
        </div>}
      </fieldset>
    </div>}
    {saveError && <p role="alert">{saveError}</p>}
    <div className="smw-crop-actions">
      <button type="button" className="sw-action" data-tone="slate" disabled={processing} onClick={onCancel}>Cancelar</button>
      <button type="button" className="smw-crop-confirm sw-satin" disabled={!value || locked || !!error} onClick={() => void apply()}>
        {processing ? "Processando…" : "Confirmar recorte"}
      </button>
    </div>
  </div>;
}
