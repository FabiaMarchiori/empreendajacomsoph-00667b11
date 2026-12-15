import { describe, expect, it } from "vitest";
import { draftStage, missingDraftFields } from "./records";
import type { Draft } from "./records";

const saved: Draft = {
  id: "fornecedor-teste", status: "preparing", version: 1,
  nome_loja: "Loja de Exemplo", categoria: "BOLSAS, MOCHILAS E MALAS",
  Whatsapp: "00000000000", Endereco: "Rua de Exemplo",
  Instagram_url: "https://www.instagram.com/loja_exemplo/",
  logo_url: "draft/logo.webp", mockup_url: "draft/mockup.webp", codigo_fornecedor: "",
  source: "Manual", source_location: "", source_notes: "", website: "", exception_reason: "",
  published_id: null, created_at: "", approved_at: null, published_at: null,
};

describe("etapa Finalizados", () => {
  it("identifica cadastros completos já salvos sem exigir código ou aprovação", () => {
    expect(draftStage(saved)).toBe("finished");
    expect(draftStage({ ...saved, status: "pending" })).toBe("finished");
  });

  it("devolve o cadastro à preparação quando um campo obrigatório fica pendente", () => {
    expect(draftStage({ ...saved, nome_loja: " " })).toBe("queue");
    expect(draftStage({ ...saved, logo_url: "" })).toBe("queue");
    expect(draftStage({ ...saved, mockup_url: "" })).toBe("queue");
  });

  it("preserva a exceção existente para endereço e WhatsApp", () => {
    const justified = { ...saved, Whatsapp: "", Endereco: "", exception_reason: "Loja aceita contato pelo Instagram." };
    expect(missingDraftFields(justified)).toEqual([]);
    expect(draftStage(justified)).toBe("finished");
    expect(draftStage({ ...justified, exception_reason: "" })).toBe("queue");
    expect(draftStage({ ...justified, logo_url: "" })).toBe("queue");
  });

  it("mantém duplicados, aprovados, publicados e descartados nas próprias etapas", () => {
    expect(draftStage({ ...saved, status: "duplicate" })).toBe("duplicate");
    expect(draftStage({ ...saved, status: "confirmed" })).toBe("duplicate");
    expect(draftStage({ ...saved, status: "approved" })).toBe("approved");
    expect(draftStage({ ...saved, status: "published" })).toBe("published");
    expect(draftStage({ ...saved, status: "discarded" })).toBe("discarded");
  });
});
