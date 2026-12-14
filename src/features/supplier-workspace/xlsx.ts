import { strToU8, zipSync } from "fflate";

const sheetNamespace = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const documentRelations = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const packageRelations = "http://schemas.openxmlformats.org/package/2006/relationships";
const xml = (body: string) => strToU8('<?xml version="1.0" encoding="UTF-8"?>' + body);

function text(value: string) {
  return Array.from(value).filter(char => {
    const point = char.codePointAt(0) ?? 0;
    return point === 9 || point === 10 || point === 13 ||
      (point >= 32 && point <= 0xd7ff) || (point >= 0xe000 && point <= 0xfffd) || point >= 0x10000;
  }).join("").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\r/g, "&#13;");
}

export function supplierXlsx(rows: string[][]) {
  // The catalog and report each fit in the first 26 columns. Inline strings keep
  // phones, codes and formula-like input as text without a formula element.
  const cells = rows.map((row, index) => {
    const rowNumber = index + 1;
    return `<row r="${rowNumber}">${row.map((value, column) =>
      `<c r="${String.fromCharCode(65 + column)}${rowNumber}" t="inlineStr"><is><t xml:space="preserve">${text(value)}</t></is></c>`
    ).join("")}</row>`;
  }).join("");
  return zipSync({
    "[Content_Types].xml": xml(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
      <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
      <Default Extension="xml" ContentType="application/xml"/>
      <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
      <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
    </Types>`),
    "_rels/.rels": xml(`<Relationships xmlns="${packageRelations}"><Relationship Id="rId1" Type="${documentRelations}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
    "xl/workbook.xml": xml(`<workbook xmlns="${sheetNamespace}" xmlns:r="${documentRelations}"><sheets><sheet name="Fornecedores" sheetId="1" r:id="rId1"/></sheets></workbook>`),
    "xl/_rels/workbook.xml.rels": xml(`<Relationships xmlns="${packageRelations}"><Relationship Id="rId1" Type="${documentRelations}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),
    "xl/worksheets/sheet1.xml": xml(`<worksheet xmlns="${sheetNamespace}"><sheetData>${cells}</sheetData></worksheet>`),
  });
}
