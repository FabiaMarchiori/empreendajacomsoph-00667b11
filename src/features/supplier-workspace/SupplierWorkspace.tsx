import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, ChartNoAxesColumn, ClipboardList, Copy, ExternalLink, FileSpreadsheet, FileUp, History, Instagram, List, ListChecks, MapPin, Plus, Search, Send, Store, Trash2 } from "lucide-react";
import { SupplierImageEditor } from "@/components/admin/SupplierImageEditor";
import type { ImageDraft, ImageKind } from "@/components/admin/supplier-image-crop";
import { commercialFields, draftStage, fieldLabels, instagramHandle, instagramURL, missingDraftFields, normalize, requiredFields, statuses, urlForResearch } from "./records";
import type { Candidate, CatalogField, CatalogRecord, Draft, ImportResult, ImportTotals } from "./records";
import { emptyPreferences, privatePreview, publishDrafts, readWorkspace, uploadDraftImage, workspace } from "./api";
import type { Inspection, Preferences } from "./api";
import { exportSuppliers } from "./files";
import { categorySelection, isRetiredSupplierCategory, supplierCategories, supplierCategorySlug } from "@/lib/supplierCategories";
import { SupplierCategoryPicker } from "./SupplierCategoryPicker";
import { ImportSuppliers } from "./ImportSuppliers";
import { OfficialBagsTransfer } from "./OfficialBagsTransfer";
import "./supplier-workspace.css";

const tabs = [
  ["catalog", "Cadastrados", Store], ["import", "Importar listas", FileUp], ["queue", "Em preparação", ClipboardList],
  ["finished", "Finalizados", ListChecks], ["duplicate", "Duplicados", Copy], ["approved", "Aprovados", BadgeCheck], ["published", "Publicados", Send], ["discarded", "Descartados", Trash2],
] as const;
const otherPlannedCategories = ["Moda Íntima", "Calçados de Jaú", "Calçados de Birigui"];
const officialWorkspace = typeof window !== "undefined" && import.meta.env.PROD &&
  window.location.origin === "https://app.empreendajacomsoph.com.br";
type BatchAction = "approve" | "publish";
type BatchStage = "finished" | "approved";
type BatchResult = { action: BatchAction; processed: number; skipped: { id: string; name: string; reason: string }[] };
const draftName = (row: Draft) => row.nome_loja || row.Instagram_url.split("/")[3] || "Cadastro sem nome";

const imageTypes = ["logo", "mockup"] as const;
const labels: Record<string, string> = { import: "Importado", restore_bags: "Rascunho transferido", save: "Salvo", approve: "Aprovado", discard: "Descartado", review: "Duplicidade revisada", publish: "Publicado", update_catalog: "Catálogo atualizado" };
const editable = (row: Draft) => !["published", "discarded"].includes(row.status);
const draftStatusLabel = (row: Draft) => draftStage(row) === "finished" ? "Finalizado" : statuses[row.status];
function changeImage(draft: Draft, kind: ImageKind, path: string) {
  return { ...draft, [kind === "logo" ? "logo_url" : "mockup_url"]: path };
}

function DraftImage({ row, kind, draft, disabled, change, remove, save, onCropActivity }: {
  row: Draft; kind: ImageKind; draft: ImageDraft | null; disabled: boolean;
  change: (image: ImageDraft | null) => void; remove: () => void;
  save: () => void; onCropActivity: (kind: ImageKind, active: boolean) => void;
}) {
  const path = kind === "logo" ? row.logo_url : row.mockup_url;
  const [preview, setPreview] = useState<{ path: string; url: string } | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!path) return;
    const active = { value: true };
    void privatePreview(path).then(url => { if (active.value) setPreview({ path, url }); }, () => { if (active.value) setError(true); });
    return () => { active.value = false; };
  }, [path]);
  return <div>
    <SupplierImageEditor supplierId={0} kind={kind} current={preview?.path === path ? preview.url : null}
      draft={draft} onChange={change} onCropActivity={onCropActivity} disabled={disabled} onRemove={remove} onSave={save} loadCurrent={async signal => {
        const url = await privatePreview(path);
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error("Não foi possível carregar a imagem privada.");
        const object = URL.createObjectURL(await response.blob());
        try {
          const image = new Image(); image.src = object; await image.decode(); return image;
        } finally { URL.revokeObjectURL(object); }
      }}/>
    {error && preview?.path !== path && path && <p role="alert">Não foi possível carregar a prévia privada. Reabra o cadastro para tentar novamente.</p>}
    {path && preview?.path !== path && !disabled && <button type="button" className="sw-action" data-tone="coral" onClick={remove}>Remover referência do rascunho</button>}
  </div>;
}

export function SupplierWorkspace({ catalog, catalogSelection, importSamples, catalogCropActive, reviewOnly = false, demoImportTotals, children }: {
  catalog: Partial<CatalogRecord>[];
  catalogSelection: Partial<CatalogRecord>[];
  importSamples?: ReactNode;
  demoImportTotals?: ImportTotals;
  catalogCropActive: boolean;
  reviewOnly?: boolean;
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  function refreshSupplierLists() {
    void queryClient.invalidateQueries({ queryKey: ["supabase-suppliers"] });
    void queryClient.invalidateQueries({ queryKey: ["bolsas-suppliers"] });
  }
  const [rows, setRows] = useState<Draft[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [prefs, setPrefs] = useState(emptyPreferences);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [importTotals, setImportTotals] = useState<ImportTotals | null>(demoImportTotals ?? null);
  const [loadError, setLoadError] = useState("");
  const [current, setCurrent] = useState<Draft | null>(null);
  const [images, setImages] = useState<Record<ImageKind, ImageDraft | null>>({ logo: null, mockup: null });
  const [cropActivity, setCropActivity] = useState({ logo: false, mockup: false });
  const onCropActivity = useCallback((kind: ImageKind, active: boolean) => {
    setCropActivity(previous => previous[kind] === active ? previous : { ...previous, [kind]: active });
  }, []);
  const cropActive = cropActivity.logo || cropActivity.mockup;
  const [phase, setPhase] = useState<"pending" | "saving" | "saved" | "error">("saved");
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [batch, setBatch] = useState<Record<BatchStage, string[]>>({ finished: [], approved: [] });
  const [batchResult, setBatchResult] = useState<BatchResult | null>(null);
  const [settingsError, setSettingsError] = useState(false);
  const latest = useRef<Draft | null>(null);
  const persisted = useRef<Draft | null>(null);
  const imageRef = useRef(images);
  const revision = useRef(0);
  const fieldsPending = useRef(false);
  const inFlight = useRef<Promise<boolean> | null>(null);
  const preferencesQueue = useRef(Promise.resolve());
  const categoryNames = new Map<string, string>();
  for (const name of [...categories, ...catalog.flatMap(supplierCategories), ...rows.flatMap(supplierCategories), ...otherPlannedCategories]) {
    const label = name.trim();
    const key = supplierCategorySlug(label);
    if (key && !isRetiredSupplierCategory(label) && !categoryNames.has(key)) categoryNames.set(key, label);
  }
  const lookup = [...categoryNames.values()].sort((a, b) => a.localeCompare(b, "pt-BR"));

  const load = useCallback(async (restore = false) => {
    try {
      const data = await readWorkspace();
      setRows(data.drafts); setCategories(data.categories); setReady(true); setLoadError("");
      if (restore) {
        const next = { ...emptyPreferences, ...data.settings };
        const selected = data.drafts.find(row => row.id === next.selected);
        const stage = selected && draftStage(selected);
        setPrefs(stage && (next.tab === "queue" || next.tab === "finished") ? { ...next, tab: stage } : next);
        select(selected ?? null);
      }
      return data.drafts;
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Não foi possível carregar a área de preparação.");
      return null;
    }
  }, []);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void load(true); });
    return () => { active = false; };
  }, [load]);
  useEffect(() => {
    if (!ready) return;
    const scheduled = window.setTimeout(() => {
      preferencesQueue.current = preferencesQueue.current.then(async () => {
        try { await workspace("preferences", prefs); setSettingsError(false); } catch { setSettingsError(true); }
      });
    }, 400);
    return () => window.clearTimeout(scheduled);
  }, [prefs, ready]);

  function select(row: Draft | null) {
    persisted.current = row; latest.current = row; fieldsPending.current = false;
    imageRef.current = { logo: null, mockup: null };
    setImages(imageRef.current); setCurrent(row); setPhase("saved"); setInspection(null);
  }
  useEffect(() => {
    if (!current?.id) return;
    let active = true;
    void workspace<Inspection>("inspect", { id: current.id }).then(data => {
      if (active) setInspection(data);
    }, error => { if (active) setMessage(error.message); });
    return () => { active = false; };
  }, [current?.id, current?.version]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => { if (cropActive || catalogCropActive || fieldsPending.current || imageRef.current.logo || imageRef.current.mockup || inFlight.current) { event.preventDefault(); event.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [cropActive, catalogCropActive]);
  function edit(row: Draft) {
    revision.current++; fieldsPending.current = true; latest.current = row; setCurrent(row); setPhase("pending");
  }
  function editImage(kind: ImageKind, image: ImageDraft | null) {
    if (!latest.current) return;
    imageRef.current = { ...imageRef.current, [kind]: image };
    setImages(imageRef.current);
  }

  const save = useCallback(async (mode: ImageKind | "fields" | "all" = "all"): Promise<boolean> => {
    while (inFlight.current) if (!await inFlight.current) return false;
    const row = latest.current;
    const base = persisted.current;
    if (!row || !base) return true;
    const media = imageRef.current;
    const savingKinds = mode === "all" ? imageTypes : mode === "fields" ? [] : [mode];
    if (!fieldsPending.current && !savingKinds.some(kind => media[kind])) return true;
    const stamp = revision.current;
    setPhase("saving"); setMessage("");
    const request = (async () => {
      try {
        const instagram = row.Instagram_url.trim() && instagramURL(row.Instagram_url);
        if (row.Instagram_url.trim() && !instagram) throw new Error("Informe um perfil válido do Instagram.");
        let fields = { ...row, Instagram_url: instagram || "" };
        for (const kind of savingKinds) {
          if (media[kind]) fields = changeImage(fields, kind, await uploadDraftImage(row.id, kind, media[kind]));
        }
        const saved = await workspace<Draft>("save", { id: row.id, version: base.version, fields });
        persisted.current = saved;
        setRows(previous => previous.map(item => item.id === saved.id ? saved : item));
        const previousStage = draftStage(base);
        const stage = draftStage(saved);
        if (stage !== previousStage) {
          setPrefs(previous => previous.tab === previousStage && previous.selected === saved.id
            ? { ...previous, tab: stage }
            : previous);
        }

        const remaining = { ...imageRef.current };
        const newerFields = stamp !== revision.current;
        let next = newerFields && latest.current ? { ...latest.current, version: saved.version } : saved;
        const savedImages = savingKinds.filter(kind => media[kind]);
        for (const kind of savedImages) {
          const field = kind === "logo" ? "logo_url" : "mockup_url";
          if (next[field] === row[field] || !newerFields) next = changeImage(next, kind, saved[field]);
          if (remaining[kind] === media[kind]) remaining[kind] = null;
        }
        latest.current = next;
        imageRef.current = remaining;
        fieldsPending.current = newerFields;
        setImages(remaining); setCurrent(next); setPhase(newerFields ? "pending" : "saved");
        if (savedImages.length === 2) setMessage("Logotipo e mockup salvos no rascunho.");
        if (savedImages.length === 1) {
          setMessage(savedImages[0] === "logo" ? "Logotipo salvo no rascunho." : "Mockup salvo no rascunho.");
        }
        return true;
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "Falha ao salvar. Tente novamente.");
        setPhase("error"); return false;
      }
    })();
    inFlight.current = request;
    try { return await request; } finally { inFlight.current = null; }
  }, []);
  useEffect(() => {
    if (phase !== "pending") return;
    const timer = window.setTimeout(() => void save("fields"), 900);
    return () => window.clearTimeout(timer);
  }, [phase, current, save]);
  async function flush() {
    if (cropActive || catalogCropActive) {
      setMessage("Confirme ou cancele o recorte no card antes de continuar.");
      return false;
    }
    while (fieldsPending.current || imageRef.current.logo || imageRef.current.mockup || inFlight.current) {
      if (!await save()) return false;
    }
    return true;
  }

  async function open(row: Draft | null, tab = prefs.tab) {
    if (busy || !await flush()) return;
    const target = row?.id === persisted.current?.id ? persisted.current : row;
    select(target ?? null);
    setPrefs(previous => ({ ...previous, selected: target?.id ?? "", tab }));
  }
  async function run(action: string, payload: object = {}) {
    if (busy) return false;
    setBusy(true); setMessage("");
    try {
      if (!await flush() || !persisted.current) return false;
      const row = persisted.current;
      const saved = await workspace<Draft>(action, { ...payload, id: row.id, version: row.version });
      setRows(previous => previous.map(item => item.id === saved.id ? saved : item)); select(saved);
      setPrefs(previous => ({ ...previous, tab: draftStage(saved), selected: saved.id }));
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Operação indisponível."); return false;
    } finally { setBusy(false); }
  }
  async function importRows(items: object[]) {
    if (busy) return false;
    setBusy(true); setMessage(""); setImportTotals(null);
    try {
      const { ids, totals } = await workspace<ImportResult>("import", { items });
      setImportTotals(totals);
      const updated = await load();
      if (!updated) {
        setMessage("Os cadastros foram importados. Atualize a fila para visualizá-los.");
        return true;
      }
      const addedIds = new Set(ids);
      const added = updated.filter(row => addedIds.has(row.id));
      const queued = added.filter(row => draftStage(row) === "queue");
      const first = queued[0] ?? added[0];
      if (first) {
        select(first);
        setPrefs({ ...emptyPreferences, selected: first.id, tab: draftStage(first) });
      }
      const duplicates = added.filter(row => draftStage(row) === "duplicate").length;
      setMessage([
        queued.length && `${queued.length} cadastro(s) enviado(s) para preparação.`,
        duplicates && `${duplicates} cadastro(s) enviado(s) para revisar em Duplicados.`,
        totals.skipped && `${totals.skipped} perfil(is) já importado(s) neste lote.`,
      ].filter(Boolean).join(" "));
      return true;
    } catch (error) {
      setMessage(error instanceof Error ? `Falha ao importar. ${error.message}` : "Falha ao importar os cadastros. Os arquivos continuam selecionados."); return false;
    } finally { setBusy(false); }
  }
  async function publish(selection: Draft[]) {
    const items = selection.filter(row => row.status === "approved");
    if (!items.length) return;
    setBusy(true); setMessage("");
    try {
      if (!await flush()) return;
      await workspace("publication_check", {
        ids: items.map(row => row.id),
        versions: Object.fromEntries(items.map(row => [row.id, row.version])),
      });
      const categoryNames = [...new Set(items.flatMap(supplierCategories))].join(", ");
      if (!window.confirm(`Publicar ${items.length} fornecedor(es) no catálogo oficial?
Categorias: ${categoryNames}.
Cadastros incompletos, duplicidades bloqueantes e referências pendentes: 0.
Serão criados ${items.length} registros com códigos próprios.`)) return;
      const result = await publishDrafts(items);
      refreshSupplierLists();
      const updated = await load();
      const row = updated?.find(item => item.id === items[0].id);
      if (row) select(row);
      setBatch(previous => ({ ...previous, approved: [] }));
      setPrefs(previous => ({ ...previous, tab: "published", selected: row?.id ?? "" }));
      setMessage(`${result.length} fornecedor(es) publicado(s).`);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Falha na publicação. Confira a lista antes de repetir."); }
    finally { setBusy(false); }
  }

  async function processBatch(action: BatchAction, selection: Draft[]) {
    if (busy || !selection.length) return;
    const verb = action === "approve" ? "Aprovar" : "Publicar";
    const destination = action === "publish" ? " no catálogo oficial" : "";
    const expectedStage = action === "approve" ? "finished" : "approved";
    const categoriesInBatch = [...new Set(selection.flatMap(supplierCategories))].join(", ");
    if (!window.confirm(`${verb} ${selection.length} fornecedor(es) selecionado(s)${destination}?
Categorias: ${categoriesInBatch || "—"}.`)) return;

    setBusy(true); setMessage(""); setBatchResult(null);
    try {
      if (!await flush()) {
        setBatchResult({ action, processed: 0, skipped: selection.map(row => ({
          id: row.id, name: draftName(row), reason: "Conclua o salvamento do cadastro em edição e tente novamente.",
        })) });
        return;
      }

      const processed = new Set<string>();
      const approved = new Map<string, Draft>();
      const pending: BatchResult["skipped"] = [];
      for (const selected of selection) {
        const row = persisted.current?.id === selected.id ? persisted.current : selected;
        try {
          if (draftStage(row) !== expectedStage) throw new Error("O cadastro mudou de etapa. Confira sua situação.");
          if (action === "approve") {
            const saved = await workspace<Draft>("approve", { id: row.id, version: row.version });
            approved.set(row.id, saved);
          } else {
            await publishDrafts([row]);
          }
          processed.add(row.id);
        } catch (error) {
          pending.push({ id: row.id, name: draftName(row),
            reason: error instanceof Error ? error.message : "A operação não pôde ser confirmada." });
        }
      }

      if (approved.size) setRows(previous => previous.map(row => approved.get(row.id) ?? row));
      const updated = await load();
      for (const failure of pending) {
        const status = updated?.find(row => row.id === failure.id)?.status;
        if (status === "published" || (action === "approve" && status === "approved")) processed.add(failure.id);
      }
      if (action === "publish" && processed.size) refreshSupplierLists();
      const skipped = pending.filter(row => !processed.has(row.id));
      const editedId = persisted.current?.id;
      if (processed.size && !skipped.length) {
        const selectedId = editedId && processed.has(editedId) ? editedId : processed.values().next().value;
        const saved = updated?.find(row => row.id === selectedId) ?? (selectedId ? approved.get(selectedId) : undefined);
        select(saved ?? null);
        setPrefs(previous => ({ ...previous, selected: saved?.id ?? "", tab: action === "approve" ? "approved" : "published" }));
      } else if (editedId && processed.has(editedId)) {
        select(null);
        setPrefs(previous => ({ ...previous, selected: "" }));
      }
      setBatch(previous => ({ ...previous, [expectedStage]: previous[expectedStage].filter(id => !processed.has(id)) }));
      setBatchResult({ action, processed: processed.size, skipped });
    } finally { setBusy(false); }
  }

  const needle = normalize(prefs.search);
  const profileNeedle = instagramHandle(needle);
  const filteredRows = rows.filter(row => (!prefs.category || supplierCategories(row).some(name => supplierCategorySlug(name) === supplierCategorySlug(prefs.category)))
    && (!prefs.status || row.status === prefs.status)
    && (!prefs.missing || !row[prefs.missing as CatalogField]?.trim())
    && (!needle || [row.nome_loja,row.Instagram_url,row.codigo_fornecedor,row.source].some(value => normalize(value).includes(needle))
      || (profileNeedle !== null && Boolean(instagramHandle(row.Instagram_url)?.includes(profileNeedle)))));
  const filteredQueue = filteredRows.filter(row => draftStage(row) === prefs.tab);
  const index = filteredQueue.findIndex(row => row.id === current?.id);
  const next = filteredQueue[index + 1];
  const previous = index > 0 ? filteredQueue[index - 1] : null;
  const locked = busy || !current || !editable(current);
  const publishAllowed = import.meta.env.VITE_SUPPLIER_WORKSPACE_PUBLISH === "true";
  const batchStage = prefs.tab === "finished" || prefs.tab === "approved" ? prefs.tab : null;
  const checkedIds = new Set(batchStage ? batch[batchStage] : []);
  const queueIds = new Set(filteredQueue.map(row => row.id));
  const selectedBatch = batchStage ? filteredQueue.filter(row => checkedIds.has(row.id)) : [];
  const allQueueSelected = queueIds.size > 0 && selectedBatch.length === queueIds.size;
  function updateBatchSelection(update: (ids: Set<string>) => void) {
    if (!batchStage) return;
    setBatch(previous => {
      const ids = new Set(previous[batchStage]);
      update(ids);
      return { ...previous, [batchStage]: [...ids] };
    });
  }
  function toggleFilteredBatch() {
    if (!queueIds.size) return;
    updateBatchSelection(ids => {
      const remove = [...queueIds].every(id => ids.has(id));
      for (const id of queueIds) {
        if (remove) ids.delete(id);
        else ids.add(id);
      }
    });
  }
  const catalogProfiles = new Set(catalog.flatMap(row => {
    const profile = row.Instagram_url && instagramURL(row.Instagram_url);
    return profile ? [profile] : [];
  }));
  function filters(nextPrefs: Partial<Preferences>) {
    setPrefs(previous => ({ ...previous, ...nextPrefs }));
  }
  function exports(format: "csv" | "xlsx", report = false, scope: "filtered" | "all" = "filtered") {
    const data = scope === "all" ? [...catalog, ...rows.filter(row => row.status !== "published")] : prefs.tab === "catalog" ? catalogSelection : filteredQueue;
    const sanitized = data.map(row => {
      if (!("status" in row)) return row;
      const { published_id, logo_url, mockup_url } = row as Draft;
      return published_id ? catalog.find(item => "id" in item && item.id === published_id) ?? row : { ...row, logo_url: "", mockup_url: "" };
    });
    void exportSuppliers(sanitized, format, report ? [
      ["Nome", "Instagram", "Categorias", "Origem", "Situação", "Pendências", "Exceção"],
      ...filteredQueue.map(row => [row.nome_loja,row.Instagram_url,supplierCategories(row).join(" | "),row.source,draftStatusLabel(row),missingDraftFields(row).map(field => fieldLabels[field]).join(", "),row.exception_reason]),
    ] : undefined).catch(() => setMessage("Não foi possível gerar a planilha."));
  }

  const importCount = new Set(rows.map(row => row.source).filter(source => source && source !== "Manual" && source !== "Cadastro manual")).size;
  const stageCounts = rows.reduce<Partial<Record<ReturnType<typeof draftStage>, number>>>((counts, row) => {
    const stage = draftStage(row);
    counts[stage] = (counts[stage] ?? 0) + 1;
    return counts;
  }, {});
  return <>
    {ready && officialWorkspace && import.meta.env.VITE_SUPPLIER_BAGS_TRANSFER === "true" &&
      <OfficialBagsTransfer onRestored={() => void load()}/>}
    <nav aria-label="Área do gerenciador" className="sw-tabs">{tabs.filter(([tab]) => !reviewOnly || tab !== "import").map(([tab, title, Icon]) => <button type="button" key={tab} data-section={tab} className={tab === "finished" ? "sw-satin" : undefined}
      aria-current={prefs.tab === tab ? "page" : undefined} disabled={busy || cropActive || catalogCropActive || (!ready && tab !== "catalog")}
      onClick={() => { if (prefs.tab !== tab) void open(rows.find(row => row.id === prefs.selected && draftStage(row) === tab) ?? null, tab); }}>
      <Icon size={16} aria-hidden="true" />
      <span>{title}</span>
      <span className="sw-tab-count" aria-hidden="true" title={tab === "import" ? "Origens distintas importadas" : undefined}>
        {tab === "catalog" ? catalog.length : !ready ? "–" : tab === "import" ? importCount : (stageCounts[tab] ?? 0)}
      </span>
    </button>)}</nav>
    {loadError && <p role="status" className="sw-feedback">{loadError} <button type="button" className="sw-action" data-tone="blue" onClick={() => void load(!ready)}>Tentar novamente</button></p>}
    {settingsError && <p role="status">Não foi possível salvar as preferências desta sessão.</p>}
    {message && <p role="status" className="sw-feedback">{message}</p>}
    {batchResult && <section className="sw-batch-result" role="status">
      <strong>{batchResult.action === "approve" ? "Aprovação concluída" : "Publicação concluída"}</strong>
      <p>{batchResult.processed} de {batchResult.processed + batchResult.skipped.length} cadastro(s) {batchResult.action === "approve" ? "aprovado(s)" : "publicado(s)"}.</p>
      {!!batchResult.skipped.length && <>
        <p>Cadastros não processados ou sem confirmação</p>
        <ul>{batchResult.skipped.map(row => <li key={row.id}><strong>{row.name}</strong> · {row.reason}</li>)}</ul>
      </>}
    </section>}
    {importTotals && <details className="sw-export-menu sw-import-summary" open>
      <summary className="sw-satin"><ChartNoAxesColumn size={16} aria-hidden="true"/>Resumo da última importação</summary>
      <ul>
        <li>Contatos importados · {importTotals.imported}</li>
        <li>Novos, sem correspondências · {importTotals.new}</li>
        <li>Duplicados com o {importSamples ? "catálogo demonstrativo" : "catálogo oficial"} · {importTotals.catalog}</li>
        <li>Duplicados entre arquivos · {importTotals.between_files}</li>
        <li>Duplicados com rascunhos · {importTotals.drafts}</li>
        <li>Possíveis duplicidades, sem correspondência exata · {importTotals.possible}</li>
        {!!importTotals.editorial && <li>Perfis editoriais excluídos · {importTotals.editorial}</li>}
        {!!importTotals.skipped && <li>Perfis já importados no lote · {importTotals.skipped}</li>}
      </ul>
      <p>As contagens de duplicados podem se sobrepor quando um contato coincide com mais de uma origem.</p>
    </details>}
    {(ready || prefs.tab === "catalog") && <details className="sw-export-menu sw-export-sheets">
      <summary className="sw-satin"><FileSpreadsheet size={16} aria-hidden="true"/>Exportar planilhas</summary>
      <div className="sw-line">
        {prefs.tab === "catalog" && <>
          <button type="button" className="sw-action" data-tone="emerald" onClick={() => exports("xlsx")}>Excel do catálogo filtrado</button>
          <button type="button" className="sw-action" data-tone="blue" onClick={() => exports("csv")}>CSV do catálogo filtrado</button>
        </>}
        {ready && <>
          <button type="button" className="sw-action" data-tone="emerald" onClick={() => exports("xlsx",false,"all")}>Exportar todos em Excel</button>
          <button type="button" className="sw-action" data-tone="blue" onClick={() => exports("csv",false,"all")}>Exportar todos em CSV</button>
        </>}
      </div>
    </details>}
    {prefs.tab === "catalog" && children}
    {prefs.tab === "import" && <ImportSuppliers categories={lookup} catalog={catalogProfiles} drafts={rows} busy={busy} onImport={importRows} samples={importSamples}/>}
    {prefs.tab !== "catalog" && prefs.tab !== "import" && ready && <>
      <div className="sw-filters">
        <label>Buscar<input value={prefs.search} placeholder="Nome, Instagram, código ou origem" onChange={event => filters({ search: event.target.value })}/></label>
        <label>Categoria<select value={categoryNames.get(supplierCategorySlug(prefs.category)) ?? prefs.category} onChange={event => filters({ category: event.target.value })}><option value="">Todas</option>{lookup.map(category => <option key={category}>{category}</option>)}</select></label>
        <label>Situação<select value={prefs.status} onChange={event => filters({ status: event.target.value })}><option value="">Todas</option>{Object.entries(statuses).map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label>Campo pendente<select value={prefs.missing} onChange={event => filters({ missing: event.target.value })}><option value="">Todos</option>{requiredFields.map(field => <option key={field} value={field}>{fieldLabels[field]}</option>)}</select></label>
      </div>
      <div className="sw-line" role="group" aria-label="Ferramentas administrativas">
        {!reviewOnly && <button type="button" className="sw-action" data-tone="turquoise" disabled={busy} onClick={async () => { if (await flush()) await importRows([{ source: "Manual" }]); }}><Plus size={16}/> Cadastro manual</button>}
        <button type="button" className="sw-action" data-tone="emerald" onClick={() => exports("xlsx")}>Excel da seleção</button>
        <button type="button" className="sw-action" data-tone="blue" onClick={() => exports("csv")}>CSV da seleção</button>
        <button type="button" className="sw-action" data-tone="violet" onClick={() => exports("xlsx",true)}>Relatório administrativo</button>
      </div>
      {!publishAllowed && prefs.tab === "approved" && <p>Publicação indisponível neste ambiente.</p>}
      {batchStage && <div className="sw-line sw-batch-toolbar" role="group" aria-label="Ações em lote">
        <button type="button" className="sw-satin" disabled={busy || !queueIds.size} onClick={toggleFilteredBatch}>
          <ListChecks size={15} aria-hidden="true"/> {allQueueSelected ? "Desmarcar todos" : "Selecionar todos"}
        </button>
        <span className="sw-batch-count" role="status">{selectedBatch.length} de {queueIds.size} selecionados</span>
        {batchStage === "finished" ?
          <button type="button" className="sw-action" data-tone="emerald" disabled={busy || !selectedBatch.length}
            onClick={() => void processBatch("approve", selectedBatch)}><BadgeCheck size={15} aria-hidden="true"/> Aprovar selecionados ({selectedBatch.length})</button> :
          <button className="sw-primary" type="button" disabled={busy || !publishAllowed || !selectedBatch.length}
            onClick={() => void processBatch("publish", selectedBatch)}><Send size={15} aria-hidden="true"/> Publicar fornecedores aprovados ({selectedBatch.length})</button>}
        {!queueIds.size && (prefs.search || prefs.category || prefs.status || prefs.missing) &&
          <button type="button" className="sw-action" data-tone="blue"
            onClick={() => filters({ search: "", category: "", status: "", missing: "" })}>Limpar filtros</button>}
      </div>}
      <div className="smw-workbench sw-workbench">
        <aside className="smw-list">
          <div className="smw-list-heading sw-satin"><h2><List size={17} aria-hidden="true"/>Fila</h2><span>{filteredQueue.length}</span></div>
          <div className="smw-list-scroll">
            {!filteredQueue.length && <p className="smw-muted p-3">Nenhum fornecedor neste filtro.</p>}
            {filteredQueue.map(row => <div className="sw-list-row" key={row.id}>
              {batchStage && <input type="checkbox" checked={checkedIds.has(row.id)} disabled={busy} aria-label={`Selecionar ${draftName(row)}`} onChange={event => {
                const checked = event.target.checked;
                updateBatchSelection(ids => {
                  if (checked) ids.add(row.id);
                  else ids.delete(row.id);
                });
              }}/>}
              <button className="smw-supplier" type="button" disabled={busy} aria-pressed={row.id === current?.id}
                data-card-tone={draftStage(row) === "duplicate" ? "coral" : !missingDraftFields(row).length ? "emerald" : "blue"} onClick={() => void open(row)}>
                <strong>{draftName(row)}</strong>
                <span>{supplierCategories(row).join(" · ") || "Sem categoria"} · {draftStatusLabel(row)}</span>
                <span>{missingDraftFields(row).length} pendências · Logo {row.logo_url ? "✓" : "–"} · Mockup {row.mockup_url ? "✓" : "–"}</span>
              </button>
            </div>)}
          </div>
        </aside>
        {!current ? <section className="smw-empty"><h2>Selecione um fornecedor da fila</h2></section> : <section className="smw-detail sw-detail">
          <div className="sw-sticky" role="group" aria-label="Ações da preparação">
            <div className="sw-line">
              <button aria-label="Anterior" type="button" className="sw-action" data-tone="slate" disabled={busy || cropActive || !previous} onClick={() => void open(previous)}><ArrowLeft size={15}/> Anterior</button>
              <button type="button" className="sw-action" data-tone="turquoise" disabled={locked || cropActive || phase === "saving"} onClick={() => void flush()}>Salvar</button>
              <button className="sw-primary" type="button" disabled={locked || cropActive || !next} onClick={() => void open(next)}>Salvar e próximo <ArrowRight size={15}/></button>
              <button type="button" className="sw-action" data-tone="blue" disabled={busy || cropActive || !next} onClick={() => void open(next)}>{phase === "saved" ? "Próximo" : "Pular fornecedor"}</button>
              <button type="button" className="sw-action" data-tone="emerald" disabled={locked || current.status === "approved"} onClick={() => void run("approve")}>Aprovar cadastro</button>
              {current.status === "approved" && <button type="button" className="sw-primary" disabled={busy || !publishAllowed} onClick={() => void publish([current])}>Publicar fornecedor</button>}
            </div>
            <p role="status">{index >= 0 ? `${index + 1} de ${filteredQueue.length} · ` : ""}{draftStatusLabel(persisted.current ?? current)} · {{ pending: "Alterações pendentes", saving: "Salvando…", saved: "Dados salvos", error: "Erro ao salvar" }[phase]}{cropActive ? " · Recorte em edição no card" : (images.logo || images.mockup) && " · Recortes confirmados aguardando salvamento"}</p>
          </div>
          <p className="smw-muted">Origem {current.source} {current.source_location && `· ${current.source_location}`}</p>
          <Research row={current} onMessage={setMessage}/>
          <div className="sw-form">
            {[...commercialFields, "codigo_fornecedor", "website", "exception_reason", "source_notes"].map(field => {
              const key = field as keyof Draft & ("website" | "exception_reason" | "source_notes" | CatalogField);
              if (key === "categoria") return <SupplierCategoryPicker key={key} options={lookup}
                selected={supplierCategories(current)} disabled={locked}
                onChange={labels => edit({ ...(latest.current ?? current), ...categorySelection(labels, current.categoria) })}/>;
              return <label key={key}>{({ website:"Site comercial", exception_reason:"Justificativa de exceção para endereço ou WhatsApp", source_notes:"Fontes e notas da pesquisa" } as Record<string,string>)[key] ?? fieldLabels[key as CatalogField]}
                <input value={current[key]} disabled={locked} maxLength={key === "source_notes" ? 4000 : 600}
                  onChange={event => edit({ ...(latest.current ?? current), [key]: event.target.value })}/></label>;
            })}
          </div>
          <div className="smw-editors">{imageTypes.map(kind => <div key={`${current.id}-${kind}`} className="smw-image-panel">
            <DraftImage kind={kind} row={current} draft={images[kind]} disabled={locked || phase === "saving"}
              onCropActivity={onCropActivity} save={() => void save(kind)}
              change={image => editImage(kind,image)} remove={() => { editImage(kind,null); edit(changeImage(latest.current ?? current,kind,"")); }}/>
          </div>)}</div>
          {inspection && inspection.matches.length > 0 && <section className="sw-duplicates"><h2>Possíveis duplicidades</h2>
            {inspection.matches.map(candidate => <Compare key={candidate.key} row={current} candidate={candidate} disabled={locked || !publishAllowed}
              update={fields => {
                if (window.confirm("Atualizar os campos selecionados no catálogo oficial?")) void run("update_catalog", { catalog_id: Number(candidate.key.split(":")[1]), expected: candidate.record, fields });
              }}/>)}
            <div className="sw-line">{[["existing","Manter cadastro existente"],["confirmed","Confirmar duplicidade"],["distinct","Não é duplicado"],["later","Analisar depois"]].map(([decision,label]) => <button type="button" className="sw-action" data-tone={decision === "confirmed" ? "coral" : decision === "distinct" ? "emerald" : "blue"} disabled={locked || (decision === "distinct" && inspection.matches.some(candidate => candidate.exact))} key={decision}
              onClick={() => void run("review",{ decision, matches: inspection.matches })}>{label}</button>)}</div>
          </section>}
          <details className="sw-history"><summary className="sw-satin"><History size={16} aria-hidden="true"/>Histórico de alterações</summary><ul>{inspection?.history.map(event => <li key={event.id}>{labels[event.action] ?? event.action} · {new Date(event.created_at).toLocaleString("pt-BR")}</li>)}</ul></details>
          <button type="button" className="sw-danger sw-action" data-tone="coral" disabled={locked} onClick={() => { if (window.confirm("Descartar este rascunho e manter seu histórico?")) void run("discard"); }}>Descartar novo registro</button>
        </section>}
      </div>
    </>}
  </>;
}

function Research({ row, onMessage }: { row: Draft; onMessage: (message: string) => void }) {
  const instagram = instagramURL(row.Instagram_url);
  const query = encodeURIComponent(row.nome_loja || row.Instagram_url);
  const website = urlForResearch(row.website);
  const links = [
    { text: "Abrir Instagram", url: instagram, tone: "magenta", Icon: Instagram },
    { text: "Pesquisar no Google", url: query && `https://www.google.com/search?q=${query}`, tone: "blue", Icon: Search },
    { text: "Consultar Google Maps", url: query && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(row.Endereco || row.nome_loja || row.Instagram_url)}`, tone: "emerald", Icon: MapPin },
    { text: "Abrir site comercial", url: website, Icon: ExternalLink },
  ];
  const copy = (field: "Instagram_url" | "Whatsapp" | "Endereco") =>
    void navigator.clipboard.writeText(row[field]).then(
      () => onMessage(`${fieldLabels[field]} copiado.`), () => onMessage("Não foi possível copiar."),
    );
  const searchLinks = links.slice(0, 3);
  const websiteLink = links[3];
  const researchLink = ({ text, url, tone, Icon }: (typeof links)[number]) => url &&
    <a className="sw-action" data-tone={tone ?? "blue"} key={text} href={url} target="_blank" rel="noopener noreferrer">
      <Icon size={15} aria-hidden="true"/>{text}
    </a>;

  return <div className="sw-research">
    <div className="sw-line sw-research-main">
      {searchLinks.map(researchLink)}
      {row.Instagram_url && <button type="button" className="sw-action" data-tone="violet" onClick={() => copy("Instagram_url")}>
        <Copy size={15} aria-hidden="true"/> Copiar Instagram
      </button>}
    </div>
    {(websiteLink.url || row.Whatsapp || row.Endereco) && <div className="sw-line">
      {researchLink(websiteLink)}
      {(["Whatsapp", "Endereco"] as const).map(field => row[field] && <button type="button" className="sw-action" data-tone="slate" key={field} onClick={() => copy(field)}>
        <Copy size={15} aria-hidden="true"/> Copiar {fieldLabels[field]}
      </button>)}
    </div>}
  </div>;
}

function Compare({ row, candidate, disabled, update }: { row: Draft; candidate: Candidate; disabled: boolean; update: (fields: string[]) => void }) {
  const [fields, setFields] = useState<string[]>([]);
  return <article className="sw-batch">
    <strong>{candidate.exact ? "Correspondência exata" : "Possível duplicidade"} · {candidate.source}</strong>
    <p>Motivo · {candidate.fields.map(field => fieldLabels[field as CatalogField]).join(", ")}</p>
    <div className="sw-compare">
      <div><strong>Novo cadastro</strong>{commercialFields.map(field => <p key={field}>{fieldLabels[field]} · {row[field] || "—"}</p>)}</div>
      <div><strong>Registro encontrado</strong>{[...commercialFields, "codigo_fornecedor" as const].map(field => <p key={field}>{fieldLabels[field]} · {candidate.record[field] || "—"}</p>)}</div>
    </div>
    {candidate.key.startsWith("catalog:") && !disabled && <div className="sw-line">
      {(["nome_loja","Whatsapp","Endereco"] as const).map(field => <label key={field}><input type="checkbox" checked={fields.includes(field)} disabled={!row[field] || row[field] === candidate.record[field]} onChange={event => setFields(current => event.target.checked ? [...current,field] : current.filter(item => item !== field))}/> {fieldLabels[field]}</label>)}
      <button type="button" className="sw-action" data-tone="turquoise" disabled={!fields.length} onClick={() => update(fields)}>Atualizar campos selecionados</button>
    </div>}
  </article>;
}
