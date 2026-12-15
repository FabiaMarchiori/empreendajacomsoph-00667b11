import { describe, expect, it } from "vitest";
import { bagsDrafts, bagsTransferImages, type BagsTransfer } from "./bags-transfer";
import type { Draft } from "./records";

const id = "30000000-0000-4000-8000-000000000001";
const path = id + "/logo-30000000-0000-4000-8000-000000000002.webp";
const draft = { id, version: 0, Instagram_url: "@LOJA_TESTE", nome_loja: "Nome preenchido", source: "Lista--Bolsas--RF.pdf", logo_url: path } as Draft;
const archive = (drafts: Draft[], images: BagsTransfer["images"] = {}): BagsTransfer => ({ version: 1, drafts, images });

describe("transferência de rascunhos de Bolsas", () => {
  it("normaliza o perfil, mantém campos e ignora o contato editorial", () => {
    const items = bagsDrafts(archive([draft, { ...draft, Instagram_url: "https://instagram.com/RastrosFemininos/" }]));
    expect(items).toEqual([{ ...draft, Instagram_url: "https://www.instagram.com/loja_teste/" }]);
  });

  it("rejeita outro lote e evita perfis repetidos na transferência", () => {
    expect(() => bagsDrafts(archive([{ ...draft, source: "Lista--Fitness--RF.pdf" }]))).toThrow(/fora do lote/);
    expect(() => bagsDrafts(archive([draft, { ...draft, id: id.replace(/1$/, "9"), Instagram_url: "https://m.instagram.com/loja_teste/?test=1" }]))).toThrow(/repetidos/);
  });

  it("exige a imagem correspondente e impede usar o caminho de outro rascunho", () => {
    expect(() => bagsTransferImages(archive([draft]), [draft])).toThrow(/todas as imagens/);
    expect(() => bagsTransferImages(archive([draft]), [{ ...draft, id: id.replace(/1$/, "9") }])).toThrow(/referência/);
    const key = "supplier-draft-images/" + path;
    const transfer = archive([draft], { [key]: "data:image/webp;base64," + btoa("RIFF\0\0\0\0WEBP") });
    expect(bagsTransferImages(transfer, [draft]).get(key)).toMatchObject({ type: "image/webp", size: 12 });
  });
});
