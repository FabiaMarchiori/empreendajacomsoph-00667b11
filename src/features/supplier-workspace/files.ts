import { supplierCategories } from "@/lib/supplierCategories";
import { catalogColumns, extractedProfiles, instagramURL, normalize } from "./records";
import type { CatalogRecord, ImportedContact } from "./records";

type Cell = string | number | boolean | Date | null | undefined;
const MAX_ROWS = 10000;
const PDF_MAX_MB = 100;
const SPREADSHEET_MAX_MB = 15;
const PDF_RANGE_BYTES = 256 * 1024;
export function csvRows(text: string): string[][] {
  const delimiter = text.split(/\r?\n/, 1)[0].includes(";") ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '"' && (!field || quoted)) {
      if (quoted && text[i + 1] === '"') { field += '"'; i++; } else quoted = !quoted;
    } else if (!quoted && (ch === delimiter || ch === "\n" || ch === "\r")) {
      row.push(field); field = "";
      if (ch !== delimiter) {
        rows.push(row); row = [];
        if (ch === "\r" && text[i + 1] === "\n") i++;
      }
    } else field += ch;
  }
  if (quoted) throw new Error("CSV com aspas incompletas.");
  if (row.length || field) rows.push([...row, field]);
  return rows;
}
function contactsFromRows(rows: Cell[][], prefix: string) {
  if (rows.length > MAX_ROWS || rows.some(row => row.length > 100)) throw new Error("Limite de 10.000 linhas e 100 colunas por planilha.");
  const header = rows[0]?.map(cell => normalize(String(cell ?? "")).replace(/[ _-]/g, "")) ?? [];
  const headerIndex = (name: string) => header.indexOf(normalize(name).replace(/[ _-]/g, ""));
  const instagram = Math.max(headerIndex("Instagram"), headerIndex("Instagram_url"));
  return rows.flatMap((row, index): ImportedContact[] => {
    if (index === 0 && instagram >= 0) return [];
    const raw = String(row[instagram] ?? "");
    const profile = instagram >= 0 ? instagramURL(raw) : null;
    const profiles = profile ? [profile] : extractedProfiles(instagram >= 0 ? raw : row.join(" "));
    const fields = Object.fromEntries(["nome_loja", "Whatsapp", "Endereco", "codigo_fornecedor"].flatMap(name => {
      const value = row[headerIndex(name)];
      return value == null ? [] : [[name, String(value).trim()]];
    }));
    const entries = profiles.length ? profiles : fields.nome_loja ? [""] : [];
    return entries.map(Instagram_url => ({ ...fields, Instagram_url, location: `${prefix}, linha ${index + 1}` }));
  });
}
function checkWorkbook(buffer: ArrayBuffer) {
  // The ZIP directory records expanded sizes. Refuse ZIP64 and oversized workbooks
  // before passing the archive to the spreadsheet parser.
  const data = new DataView(buffer);
  const end = data.byteLength;
  for (let pos = end - 22; pos >= Math.max(0, end - 65557); pos--) {
    if (data.getUint32(pos, true) !== 0x06054b50 || pos + 22 + data.getUint16(pos + 20, true) !== end) continue;
    const entries = data.getUint16(pos + 10, true);
    let offset = data.getUint32(pos + 16, true), expanded = 0;
    if (entries > 1500 || offset >= pos || data.getUint16(pos + 4, true) || data.getUint16(pos + 6, true)) break;
    for (let index = 0; index < entries; index++) {
      if (offset + 46 > pos || data.getUint32(offset, true) !== 0x02014b50) throw new Error("Estrutura do Excel inválida.");
      expanded += data.getUint32(offset + 24, true);
      if (expanded > 50 * 1024 * 1024) throw new Error("A planilha descompactada excede 50 MB.");
      offset += 46 + data.getUint16(offset + 28, true) + data.getUint16(offset + 30, true) + data.getUint16(offset + 32, true);
    }
    if (offset > pos) break;
    return;
  }
  throw new Error("Estrutura do Excel inválida ou acima do limite.");
}
export async function readSupplierFile(file: File, progress: (done: number, total: number) => void) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (extension !== "pdf" && extension !== "xlsx" && extension !== "csv") throw new Error("Selecione um PDF, Excel .xlsx ou CSV.");
  if (!file.size) throw new Error("O arquivo selecionado está vazio.");
  const maxMb = extension === "pdf" ? PDF_MAX_MB : SPREADSHEET_MAX_MB;
  if (file.size > maxMb * 1024 * 1024) throw new Error(`Selecione um arquivo de até ${maxMb} MB.`);
  const signature = new Uint8Array(await file.slice(0, 5).arrayBuffer());
  if (extension === "csv") {
    if (signature.includes(0)) throw new Error("CSV inválido. Use UTF-8.");
    const rows = csvRows((await file.text()).replace(/^\uFEFF/, ""));
    progress(1, 1);
    return { contacts: contactsFromRows(rows, "CSV"), pages: 0, note: "" };
  }
  if (extension === "xlsx") {
    if (signature[0] !== 0x50 || signature[1] !== 0x4b) throw new Error("Arquivo Excel inválido.");
    checkWorkbook(await file.arrayBuffer());
    const { default: readExcel } = await import("read-excel-file/browser");
    const sheets = await readExcel(file);
    progress(sheets.length, sheets.length);
    return { contacts: sheets.flatMap(sheet => contactsFromRows(sheet.data, sheet.sheet)), pages: sheets.length, note: "" };
  }
  const header = new TextDecoder().decode(await file.slice(0, 1024).arrayBuffer());
  if (!header.includes("%PDF-")) throw new Error("O arquivo selecionado não é um PDF válido.");

  const [{ getDocument, GlobalWorkerOptions, InvalidPDFException, PasswordException, PDFDataRangeTransport }, { default: worker }] =
    await Promise.all([
      import("pdfjs-dist/legacy/build/pdf.mjs"),
      import("pdfjs-dist/legacy/build/pdf.worker.min.mjs?url"),
    ]).catch(() => { throw new Error("O leitor de PDF não carregou. Atualize a página e tente novamente."); });
  GlobalWorkerOptions.workerSrc = worker;
  let rejectRead: (error: Error) => void;
  const readFailure = new Promise<never>((_, reject) => { rejectRead = reject; });
  class LocalPdfRange extends PDFDataRangeTransport {
    private active = true;

    requestDataRange(begin: number, end: number) {
      void file.slice(begin, end).arrayBuffer().then(buffer => {
        if (this.active) this.onDataRange(begin, new Uint8Array(buffer));
      }).catch(() => {
        if (this.active) rejectRead(new Error("Não foi possível ler o arquivo no dispositivo. Selecione uma cópia local e tente novamente."));
      });
    }

    abort() { this.active = false; }
  }

  const range = new LocalPdfRange(file.size, new Uint8Array(0));
  const task = getDocument({
    range, rangeChunkSize: PDF_RANGE_BYTES,
    disableStream: true, disableAutoFetch: true, useSystemFonts: false, useWasm: false,
  });

  async function extractPdf() {
    const pdf = await task.promise;
    if (pdf.numPages > 300) throw new Error("Divida o PDF em arquivos de até 300 páginas.");
    let hasText = false;
    const contacts: ImportedContact[] = [];
    progress(0, pdf.numPages);
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number).catch(() => {
        throw new Error(`Não foi possível abrir a página ${number} de ${pdf.numPages}. Exporte o PDF novamente e tente importar.`);
      });
      try {
        const [text, annotations] = await Promise.all([page.getTextContent(), page.getAnnotations()]);
        const content = text.items.map(item => "str" in item ? item.str : "").join(" ");
        hasText ||= Boolean(content.trim());
        const links = annotations.flatMap(item => typeof item.url === "string" ? [item.url] : []);
        const profiles = new Set([...extractedProfiles(content), ...links.flatMap(extractedProfiles)]);
        for (const Instagram_url of profiles) contacts.push({ Instagram_url, location: `Página ${number}` });
      } catch {
        throw new Error(`Não foi possível ler a página ${number} de ${pdf.numPages}. Exporte o PDF novamente e tente importar.`);
      } finally { page.cleanup(); }
      progress(number, pdf.numPages);
    }
    const note = hasText
      ? contacts.length ? "" : "Nenhum perfil do Instagram foi encontrado no texto ou nos links do PDF."
      : "Este PDF não tem texto extraível. Foram verificados os links clicáveis. Para páginas digitalizadas, use um PDF com texto pesquisável.";
    return { contacts, pages: pdf.numPages, note };
  }

  try {
    return await Promise.race([extractPdf(), readFailure]);
  } catch (error) {
    if (error instanceof PasswordException) throw new Error("O PDF está protegido por senha. Abra o arquivo e exporte uma cópia sem senha para importar.");
    if (error instanceof InvalidPDFException) throw new Error("O PDF está incompleto ou corrompido. Baixe ou exporte o arquivo novamente.");
    throw error;
  } finally {
    range.abort();
    await task.destroy();
  }
}

const spreadsheetText = (value: string) => /^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(value) ? `'${value}` : value;
export function makeSupplierCsv(rows: string[][]) {
  return "\uFEFF" + rows.map(row => row.map(value => `"${spreadsheetText(value).replace(/"/g, '""')}"`).join(",")).join("\r\n");
}
export async function exportSuppliers(records: Partial<CatalogRecord>[], format: "csv" | "xlsx", report?: string[][]) {
  const rows = report ?? [Array.from(catalogColumns), ...records.map(record => catalogColumns.map(field => field === "categoria" ? supplierCategories(record).join(" | ") : record[field] ?? ""))];
  const name = report ? "relatorio-administrativo" : "fornecedores";
  const file = format === "xlsx"
    ? new Blob([new Uint8Array((await import("./xlsx")).supplierXlsx(rows))], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
    : new Blob([makeSupplierCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = `${name}.${format}`; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
