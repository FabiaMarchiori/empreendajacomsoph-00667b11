import { catalogColumns, commercialFields, instagramHandle, normalize, requiredFields } from "@/features/supplier-workspace/records";
import type { Candidate, CatalogField, CatalogRecord, Draft, ImportTotals } from "@/features/supplier-workspace/records";
import type { Inspection, Preferences } from "@/features/supplier-workspace/api";
import { imageBlob } from "./media";
import sampleImage from "./imagem-teste.png?url";

type CatalogRow = CatalogRecord & { id: number; created_at: string };
type DemoDraft = Draft & { reviewed?: string[] };
type State = {
  catalog: CatalogRow[];
  drafts: DemoDraft[];
  settings: Preferences | null;
  history: Record<string, Inspection["history"]>;
  examplesAdded?: boolean;
  reviewTransferred?: boolean;
};
type Payload = {
  id?: string | number;
  catalog_id?: number;
  version?: number;
  ids?: string[];
  versions?: Record<string, number>;
  fields?: Partial<DemoDraft> | string[];
  expected?: Partial<CatalogRecord>;
  decision?: string;
  matches?: Candidate[];
  items?: Partial<Draft>[];
};
export const privateReview = Boolean(import.meta.env.VITE_SUPPLIER_REVIEW_HOST);
const designReview = import.meta.env.VITE_SUPPLIER_DESIGN_REVIEW === true;
export const designReviewTotals: ImportTotals | undefined = designReview
  ? { imported: 3, new: 2, catalog: 1, between_files: 0, drafts: 0, possible: 0 }
  : undefined;
const key = designReview ? "supplier-preview-46-data-v1" : privateReview ? "supplier-private-bolsas-review-v1" : "supplier-preview-44-data-v1";
const batchId = "55af9971-5fb8-4601-99da-9d179bbdc1b3";
const reviewPreferences: Preferences = { selected: "", search: "", category: "", missing: "", status: "", tab: "queue" };
const categories = ["BOLSAS, MOCHILAS E MALAS", "Moda Fitness", "Papelaria criativa", "Decoração", "Acessórios"];
const blank = Object.fromEntries(catalogColumns.map(field => [field, ""])) as Record<CatalogField, string>;
const date = () => new Date().toISOString();

function draft(fields: Partial<Draft> = {}): DemoDraft {
  return {
    ...blank, ...fields, id: crypto.randomUUID(), version: 0, status: "pending",
    source: fields.source ?? "Cadastro manual", source_location: fields.source_location ?? "",
    source_notes: "", website: "", exception_reason: "", published_id: null,
    created_at: date(), approved_at: null, published_at: null,
  };
}

export const reviewSource = "Lista--Bolsas--RF.pdf";

export function isReviewSource(value: string) {
  return /^lista[- _]+bolsas[- _]+rf(?: \([0-9]+\))?\.pdf$/i.test(value.trim());
}

export async function initializeReview() {
  if (!privateReview || location.hostname !== import.meta.env.VITE_SUPPLIER_REVIEW_HOST) {
    throw new Error("A conferência só abre no ambiente protegido.");
  }
  if (localStorage.getItem(key)) return;
  const response = await fetch("/__supplier_review_seed", { cache: "no-store" });
  if (!response.ok) throw new Error("Não foi possível abrir a cópia de conferência.");
  const input = await response.json() as {
    catalog: (Pick<CatalogRow, "id" | "nome_loja" | "Instagram_url" | "codigo_fornecedor" | "categoria">)[];
    profiles: { handle: string; pages: number[] }[];
  };
  const catalog = input.catalog.map(item => ({ ...blank, created_at: date(), ...item }));
  const catalogHandles = new Set(catalog.map(row => instagramHandle(row.Instagram_url)));
  const drafts = input.profiles.filter(item => item.handle !== "rastrosfemininos").map(item => {
    const found = catalogHandles.has(item.handle);
    return { ...draft({
      Instagram_url: `https://www.instagram.com/${item.handle}/`,
      categoria: categories[0], source: reviewSource, source_location: `Página ${item.pages[0]}`, source_batch: batchId,
    }), status: found ? "duplicate" as const : "pending" as const };
  });
  if (catalog.length !== 417 || drafts.length !== 90 || drafts.filter(row => row.status === "duplicate").length !== 33) {
    throw new Error("A cópia de conferência não corresponde ao lote validado.");
  }
  save({ catalog, drafts, settings: reviewPreferences, history: {}, examplesAdded: true });
}

export function read(): State {
  const saved = localStorage.getItem(key);
  if (!saved && privateReview) throw new Error("Abra a conferência pelo ambiente protegido.");
  const state: State = saved ? JSON.parse(saved) as State : {
    catalog: [{
      ...blank, id: 1, created_at: date(), nome_loja: "Ateliê de Exemplo",
      categoria: categories[0], codigo_fornecedor: "F001", Instagram_url: "https://www.instagram.com/atelie_exemplo/",
      Whatsapp: "00000000000", Endereco: "Rua de Exemplo · endereço fictício",
      logo_url: sampleImage, mockup_url: sampleImage,
    }],
    drafts: [
      draft({ nome_loja: "Bolsas de Exemplo", categoria: categories[0], Instagram_url: "https://www.instagram.com/bolsas_demo_01/" }),
      draft({ nome_loja: "Fitness de Exemplo", categoria: categories[1], Instagram_url: "https://www.instagram.com/fitness_demo_02/" }),
    ],
    settings: null,
    history: {},
  };
  if (state.examplesAdded) return state;
  const catalogExamples = [
    ["Oficina de Papel", categories[2], "oficina_papel_demo", true, true],
    ["Casa das Formas", categories[3], "casa_formas_demo", false, true],
    ["Linha Ativa", categories[1], "linha_ativa_demo", true, false],
    ["Acessórios Aurora", categories[4], "aurora_demo", true, true],
    ["Estúdio Horizonte", categories[0], "horizonte_demo", true, true],
  ] as const;
  const newCatalog: CatalogRow[] = catalogExamples.map(([nome_loja, categoria, handle, logo, mockup], i) => ({
    ...blank, id: 10001 + i, created_at: date(), nome_loja, categoria,
    codigo_fornecedor: `F${10001 + i}`, Instagram_url: `https://www.instagram.com/${handle}/`,
    logo_url: logo ? sampleImage : "", mockup_url: mockup ? sampleImage : "",
  }));
  state.catalog.push(...newCatalog);
  const approved = draft({
    nome_loja: "Papelaria Ponto de Cor", categoria: categories[2], source: "Papelaria · amostra",
    Instagram_url: "https://www.instagram.com/ponto_cor_demo/", Whatsapp: "00000000001",
    Endereco: "Rua de Exemplo · localização fictícia",
  });
  const published: DemoDraft = { ...draft({
    nome_loja: newCatalog[4].nome_loja, categoria: newCatalog[4].categoria, Instagram_url: newCatalog[4].Instagram_url,
    codigo_fornecedor: newCatalog[4].codigo_fornecedor,
    source: "Bolsas · amostra",
    logo_url: "fixtures/logo.webp", mockup_url: "fixtures/mockup.webp",
  }), status: "published", published_id: newCatalog[4].id, published_at: date(), approved_at: date() };
  state.drafts.push(
    { ...draft({ nome_loja: "Morada Criativa", categoria: categories[3], source: "Decoração · amostra" }), status: "incomplete" },
    { ...draft({ nome_loja: "Aurora Acessórios", categoria: categories[4], Instagram_url: newCatalog[3].Instagram_url, source: "Acessórios · amostra" }), status: "duplicate" },
    { ...approved, status: "approved", approved_at: date(), logo_url: "fixtures/logo.webp", mockup_url: "fixtures/mockup.webp" },
    published,
    { ...draft({ nome_loja: "Rascunho de Papelaria", categoria: categories[2], source: "Papelaria · amostra" }), status: "discarded" },
  );
  if (designReview) {
    const selected = state.drafts[0];
    const duplicate = state.drafts.find(row => row.status === "duplicate");
    const ready: DemoDraft = { ...draft({
      nome_loja: "Ateliê Maré Azul", categoria: categories[0],
      Instagram_url: "https://www.instagram.com/mare_azul_demo/", Whatsapp: "00000000002",
      Endereco: "Alameda das Marés, 42 · endereço fictício",
      logo_url: "fixtures/logo.webp", mockup_url: "fixtures/mockup.webp",
      source: "Lote de Bolsas · demonstração",
    }), status: "preparing" };
    if (import.meta.env.VITE_SUPPLIER_DEMO_HOST?.startsWith("deploy-preview-48--")) {
      newCatalog[0].categorias_adicionais = [categories[0]];
      ready.categorias_adicionais = [categories[4]];
    }
    selected.source = ready.source;
    state.drafts.splice(1, 0, ready);
    if (duplicate) duplicate.source = ready.source;
    const demoHost = import.meta.env.VITE_SUPPLIER_DEMO_HOST ?? "";
    const extraRows = demoHost.startsWith("deploy-preview-51--") ? 31 : demoHost.startsWith("deploy-preview-50--") ? 9 : 0;
    if (extraRows) {
      for (let index = 1; index <= extraRows; index++) {
        for (const status of ["preparing", "approved"] as const) {
          state.drafts.push({
            ...ready, id: crypto.randomUUID(), status,
            nome_loja: `${status === "approved" ? "Papelaria" : "Ateliê"} de Exemplo ${index}`,
            Instagram_url: `https://www.instagram.com/soph_demo_${status}_${index}/`,
            Whatsapp: `00000000${status === "approved" ? "3" : "4"}0${index}`,
            Endereco: `Endereço fictício ${index} para ${status === "approved" ? "Papelaria" : "Ateliê"}`,
          });
        }
      }
    }
    state.settings = { ...reviewPreferences, selected: selected.id };
    state.history[selected.id] = [{ id: 1, action: "import", created_at: selected.created_at }];
  }
  state.examplesAdded = true;
  save(state);
  return state;
}

export function save(state: State) { localStorage.setItem(key, JSON.stringify(state)); }

export function validateTransfer(drafts: Draft[]) {
  const state = read();
  if (!privateReview || state.reviewTransferred) throw new Error("Este ambiente já recebeu uma transferência.");
  if (state.drafts.some(row => row.version > 0)) {
    throw new Error("Já há edições nesta conferência. Preserve-as antes de transferir outro arquivo.");
  }
  const previous = new Map<string, Draft>();
  const ids = new Set<string>();
  const allowed = new Set(state.drafts.map(row => instagramHandle(row.Instagram_url)));
  for (const row of drafts) {
    if (!row || typeof row.source !== "string" || !isReviewSource(row.source) || typeof row.Instagram_url !== "string") {
      throw new Error("A transferência contém um rascunho fora do lote de Bolsas.");
    }
    const handle = instagramHandle(row.Instagram_url);
    if (!handle || !allowed.has(handle)) continue;
    if (previous.has(handle) || ids.has(row.id)) {
      throw new Error("Há rascunhos repetidos no arquivo. A conferência foi preservada para evitar sobrescrever preenchimentos.");
    }
    ids.add(row.id);
    previous.set(handle, row);
  }
  return { state, previous };
}

export function mergeReview(drafts: Draft[]) {
  const { state, previous } = validateTransfer(drafts);
  state.drafts = state.drafts.map(row => {
    const old = previous.get(instagramHandle(row.Instagram_url) ?? "");
    if (!old) return row;
    const copy = { ...row };
    for (const field of [...catalogColumns, "source_notes", "website", "exception_reason"] as const) {
      if (typeof old[field] === "string") copy[field] = old[field];
    }
    return {
      ...copy, id: old.id, version: old.version, Instagram_url: row.Instagram_url,
      status: row.status, source_location: typeof old.source_location === "string" ? old.source_location : row.source_location,
    };
  });
  state.settings = reviewPreferences;
  state.reviewTransferred = true;
  save(state);
  return previous.size;
}

function candidates(state: State, row: DemoDraft): Candidate[] {
  const catalog = state.catalog.filter(item => item.id !== row.published_id).map(record => ({ key: `catalog:${record.id}`, source: "Catálogo demonstrativo", source_batch: null, record }));
  const queue = state.drafts.filter(item => item.id !== row.id && !["published", "discarded", "confirmed"].includes(item.status))
    .map(record => ({ key: `draft:${record.id}`, source: record.source, source_batch: record.source_batch, record }));
  return [...catalog, ...queue].flatMap(item => {
    const fields = (["Instagram_url", "codigo_fornecedor", "nome_loja", "Whatsapp", "Endereco"] as const).filter(field => {
      if (field === "Instagram_url") {
        const handle = instagramHandle(row[field]);
        return Boolean(handle && handle === instagramHandle(item.record[field]));
      }
      if (field === "Whatsapp") {
        const phone = (value: string) => value.replace(/\D/g, "").replace(/^55([0-9]{10,11})$/, "$1");
        const number = phone(row[field]);
        return number.length >= 10 && number === phone(item.record[field]);
      }
      if (field === "codigo_fornecedor") return Boolean(row[field].trim() && row[field].trim().toUpperCase() === item.record[field].trim().toUpperCase());
      const name = (value: string) => normalize(value).replace(/[^a-z0-9]/g, "");
      const a = name(row[field]), b = name(item.record[field]);
      return a === b && a.length > 1 || Math.min(a.length, b.length) >= 7 && (a.startsWith(b) || b.startsWith(a));
    });
    return fields.length ? [{ ...item, fields, exact: fields.includes("Instagram_url") || fields.includes("codigo_fornecedor") }] : [];
  });
}

function needsReview(state: State, row: DemoDraft) {
  return candidates(state, row).some(item => item.exact || !row.reviewed?.includes(item.key));
}

function ready(row: DemoDraft) {
  return requiredFields.every(field => Boolean(row[field]) ||
    (["Whatsapp", "Endereco"].includes(field) && Boolean(row.exception_reason)));
}

function event(state: State, id: string, action: string) {
  const list = state.history[id] ?? [];
  state.history[id] = [{ id: (list[0]?.id ?? 0) + 1, action, created_at: date() }, ...list];
}

function verifyPublish(state: State, row: DemoDraft, versions?: Record<string, number>) {
  if (row.status === "published") return;
  if (row.status !== "approved" || versions?.[row.id] !== row.version || !ready(row)) {
    throw new Error("Revise a versão e os campos obrigatórios do cadastro.");
  }
  if (!categories.includes(row.categoria)) throw new Error("Selecione uma categoria ativa de teste.");
  if (needsReview(state, row)) {
    throw new Error("Revise as duplicidades antes de publicar.");
  }
}

export async function demoWorkspace(action: string, value: unknown) {
  const state = read();
  const payload = value as Payload;
  if (privateReview && ["import", "edit_catalog", "update_catalog", "publish", "publication_check"].includes(action)) {
    throw new Error("O catálogo e o lote são fixos no ambiente de conferência.");
  }
  switch (action) {
    case "load": return { drafts: state.drafts, settings: state.settings, categories };
    case "preferences":
      state.settings = value as Preferences;
      save(state);
      return {};
    case "import": {
      const input = Array.isArray(value) ? value as Partial<Draft>[] : payload.items;
      if (!Array.isArray(input)) throw new Error("Lista de importação inválida.");
      if (input.length > 2000) throw new Error("Importe até 2.000 registros por vez.");
      const drafts = input.map(item => draft(item));
      state.drafts.unshift(...drafts);
      const totals: ImportTotals = { imported: drafts.length, new: 0, catalog: 0, drafts: 0, between_files: 0, possible: 0 };
      for (const row of drafts) {
        const matches = candidates(state, row);
        const catalogMatches = matches.some(item => item.exact && item.key.startsWith("catalog:"));
        const draftMatches = matches.filter(item => item.exact && item.key.startsWith("draft:"));
        if (matches.length) row.status = "duplicate";
        else totals.new++;
        if (catalogMatches) totals.catalog++;
        if (draftMatches.length) totals.drafts++;
        if (row.source_batch && draftMatches.some(item => item.source_batch && item.source_batch !== row.source_batch)) totals.between_files++;
        if (matches.length && !catalogMatches && !draftMatches.length) totals.possible++;
        event(state, row.id, "import");
      }
      save(state);
      const ids = drafts.map(row => row.id);
      return Array.isArray(value) ? ids : { ids, totals };
    }
    case "publication_check":
    case "publish": {
      const selection = (payload.ids ?? []).map(id => {
        const row = state.drafts.find(item => item.id === id);
        if (!row) throw new Error("Rascunho indisponível.");
        verifyPublish(state, row, payload.versions);
        return row;
      });
      if (action === "publication_check") return [];
      for (const row of selection) {
        if (row.status === "published") continue;
        verifyPublish(state, row, payload.versions);
        const id = Math.max(0, ...state.catalog.map(item => item.id)) + 1;
        const paths = { logo_url: `supplier-images/workspace/${row.logo_url}`, mockup_url: `supplier-images/workspace/${row.mockup_url}` };
        if (!(await imageBlob(paths.logo_url)) || !(await imageBlob(paths.mockup_url))) throw new Error("Salve as imagens antes de publicar.");
        const code = `F${String(id).padStart(3, "0")}`;
        const fields = Object.fromEntries(catalogColumns.map(field => [field, row[field]])) as Record<CatalogField, string>;
        state.catalog.push({ ...fields, categorias_adicionais: row.categorias_adicionais, ...paths, id, codigo_fornecedor: code, created_at: date() });
        Object.assign(row, { status: "published", published_id: id, published_at: date(), codigo_fornecedor: code, version: row.version + 1 });
        event(state, row.id, "publish");
      }
      save(state);
      return selection.map(row => ({ id: row.published_id, code: row.codigo_fornecedor }));
    }
    case "edit_catalog": {
      const row = state.catalog.find(item => item.id === payload.id);
      if (!row || commercialFields.some(field => row[field] !== payload.expected?.[field])) {
        throw new Error("Fornecedor alterado. Atualize a lista antes de editar.");
      }
      const fields = payload.fields as Partial<CatalogRecord>;
      for (const field of commercialFields) if (field in fields) row[field] = fields[field] ?? "";
      if (fields.categorias_adicionais) row.categorias_adicionais = fields.categorias_adicionais;
      save(state);
      return row;
    }
  }

  const row = state.drafts.find(item => item.id === payload.id);
  if (!row) throw new Error("Rascunho indisponível.");
  if (action === "inspect") return { matches: candidates(state, row), history: state.history[row.id] ?? [] };
  if (payload.version !== row.version) {
    throw Object.assign(new Error("O rascunho foi atualizado em outra sessão."), { code: "PT409" });
  }
  if (["published", "discarded"].includes(row.status)) throw new Error("Este rascunho foi encerrado.");

  if (action === "save") {
    const fields = payload.fields as Partial<DemoDraft>;
    const allowed = [...catalogColumns, "website", "source_notes", "exception_reason"] as const;
    const edited = Object.fromEntries(allowed.map(field => [field, fields[field] ?? ""]));
    if ([...commercialFields, "codigo_fornecedor"].some(field => row[field] !== edited[field])) row.reviewed = [];
    Object.assign(row, edited);
    if (fields.categorias_adicionais) row.categorias_adicionais = fields.categorias_adicionais;
    row.approved_at = null;
    row.status = needsReview(state, row) ? "duplicate" : ready(row) ? "preparing" : "incomplete";
  } else if (action === "approve") {
    if (!ready(row) || needsReview(state, row)) {
      throw new Error("Revise as duplicidades e os dados pendentes antes de aprovar.");
    }
    row.status = "approved";
    row.approved_at = date();
  } else if (action === "review") {
    if (payload.decision === "distinct") {
      const matches = candidates(state, row);
      if (matches.some(item => item.exact)) throw new Error("Instagram ou código idêntico. Corrija o dado ou confirme a duplicidade.");
      row.reviewed = matches.map(item => item.key);
      row.status = ready(row) ? "preparing" : "incomplete";
    } else row.status = payload.decision === "later" ? "duplicate" : "confirmed";
  } else if (action === "discard") {
    row.status = "discarded";
  } else if (action === "update_catalog") {
    const target = state.catalog.find(item => item.id === payload.catalog_id);
    if (!target || !Array.isArray(payload.fields)) throw new Error("Registro indisponível.");
    for (const field of payload.fields) {
      if (["nome_loja", "Whatsapp", "Endereco"].includes(field)) target[field as CatalogField] = row[field as CatalogField];
    }
    row.status = "confirmed";
  } else throw new Error("Operação indisponível na demonstração.");

  row.version++;
  event(state, row.id, action);
  save(state);
  return row;
}

export function getCatalogImage(id: number, kind: "logo" | "mockup") {
  const supplier = read().catalog.find(row => row.id === id);
  return kind === "logo" ? supplier?.logo_url : supplier?.mockup_url;
}
