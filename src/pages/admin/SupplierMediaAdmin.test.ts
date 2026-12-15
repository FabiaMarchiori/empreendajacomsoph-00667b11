import { describe, expect, it } from "vitest";
import { cropBounds, panCrop, centerCrop } from "@/components/admin/supplier-image-crop";
import { linkedSuppliers, categoryKey, categoryOptions, supplierMediaWritesEnabled } from "./supplier-media";
import type { Database } from "@/integrations/supabase/types";
type Supplier = Database["public"]["Tables"]["fornecedores"]["Row"];
function row(id: number, patch: Partial<Supplier> = {}): Supplier {
  return {
    categorias_adicionais: [], id, nome_loja: "Loja Exemplo", codigo_fornecedor: "F001", categoria: "A", Instagram_url: "https://www.instagram.com/exemplo/", logo_url: null, mockup_url: null, created_at: "2026-01-01", Endereco: null, Whatsapp: null, ...patch };
}
describe("supplier media association", () => {
  it("includes the same verified supplier across categories", () => {
    const a = row(1), b = row(2, { categoria: "B" }), c = row(3, { codigo_fornecedor: "F002" });
    expect(linkedSuppliers([a,b,c],a).map(x=>x.id)).toEqual([1,2]);
  });
  it("does not propagate an ambiguous code", () => {
    const a = row(1), b = row(2,{ nome_loja: "Outra loja" });
    expect(linkedSuppliers([a,b],a)).toEqual([a]);
  });
  it("does not propagate conflicting Instagram profiles", () => {
    const a = row(1), b = row(2,{ Instagram_url: "https://www.instagram.com/outra/" });
    expect(linkedSuppliers([a,b],a)).toEqual([a]);
  });
  it("does not match empty codes or just the shop name", () => {
    const a = row(1,{ codigo_fornecedor: null }), b = row(2,{ codigo_fornecedor: null });
    expect(linkedSuppliers([a,b],a)).toEqual([a]);
  });
});
describe("image crop geometry", () => {
  it("crops a wide print into a centered square without stretching", () => {
    expect(cropBounds(1200,800,400,400,1,50,50)).toEqual({sx:200,sy:0,sw:800,sh:800});
  });
  it("keeps a portrait crop within source bounds at maximum pan", () => {
    const crop = cropBounds(1000,1200,720,1280,2,100,100);
    expect(crop.sx+crop.sw).toBeCloseTo(1000);
    expect(crop.sy+crop.sh).toBeCloseTo(1200);
    expect(crop.sw/crop.sh).toBeCloseTo(720/1280);
  });
});

describe("category filter normalization", () => {
  it("combines invisible whitespace, casing and accent variants without losing records", () => {
    const rows = [
      row(1, { categoria: "ACESSÓRIOS E LAÇOS " }),
      row(2, { categoria: "acessorios e lacos" }),
      row(3, { categoria: " ACESSÓRIOS  E LAÇOS" }),
      row(4, { categoria: "EMBALAGENS PERSONALIZADAS" }),
    ];
    expect(categoryOptions(rows)).toEqual([
      { value: "acessorios e lacos", label: "ACESSÓRIOS E LAÇOS" },
      { value: "embalagens personalizadas", label: "EMBALAGENS PERSONALIZADAS" },
    ]);
    expect(rows.filter(r=>categoryKey(r.categoria)==="acessorios e lacos").map(r=>r.id)).toEqual([1,2,3]);
  });
});

describe("direct crop interaction", () => {
  it("moves the artwork in the direction of the pointer without changing zoom", () => {
    const start = cropBounds(1000,800,400,400,2,50,50);
    const pos = panCrop(1000,800,400,400,2,50,50,30,-20,200,200);
    const end = cropBounds(1000,800,400,400,2,pos.x,pos.y);
    expect(end.sx).toBeCloseTo(start.sx - 60);
    expect(end.sy).toBeCloseTo(start.sy + 40);
    expect(end.sw).toBe(start.sw);
  });
  it("clamps extreme dragging to the image boundaries", () => {
    expect(panCrop(1000,800,400,400,2,50,50,9999,-9999,200,200)).toEqual({x:0,y:100});
  });
  it("handles axes with no available movement", () => {
    expect(panCrop(800,800,400,400,1,50,50,100,100,200,200)).toEqual({x:50,y:50});
  });
  it("centers the selected point from the full screenshot", () => {
    const pos = centerCrop(1000,800,400,400,5,220,520);
    const bounds = cropBounds(1000,800,400,400,5,pos.x,pos.y);
    expect(bounds.sx + bounds.sw/2).toBeCloseTo(220);
    expect(bounds.sy + bounds.sh/2).toBeCloseTo(520);
  });
});

describe("mockup fit geometry", () => {
  it("preserves a tall screenshot with centered side padding", () => {
    const b = cropBounds(400,900,720,1280,1,50,50,"contain");
    expect(b.sy).toBeCloseTo(0);
    expect(b.sh).toBeCloseTo(900);
    expect(b.sw).toBeCloseTo(506.25);
    expect(b.sx).toBeCloseTo(-53.125);
  });
  it("preserves a wide screenshot without stretching", () => {
    const b = cropBounds(1200,600,720,1280,1,50,50,"contain");
    expect(b.sw).toBeCloseTo(1200);
    expect(b.sh).toBeCloseTo(2133.333333);
    expect(b.sx).toBeCloseTo(0);
    expect(b.sy).toBeLessThan(0);
  });
  it("keeps a 9:16 screenshot filling the output", () => {
    expect(cropBounds(720,1280,720,1280,1,50,50,"contain")).toEqual({sx:0,sy:0,sw:720,sh:1280});
  });
  it("allows pan once the contained image is enlarged", () => {
    const p = panCrop(400,900,720,1280,2,50,50,20,20,150,266.6667,"contain");
    expect(p.x).toBeLessThan(50);
    expect(p.y).toBeLessThan(50);
  });
});

describe("contained mockup repositioning", () => {
  it("moves a contained screenshot within its white margins", () => {
    const initial = cropBounds(402,1200,720,1280,1,50,50,"contain");
    const pos = panCrop(402,1200,720,1280,1,50,50,20,0,180,320,"contain");
    const moved = cropBounds(402,1200,720,1280,1,pos.x,pos.y,"contain");
    expect(moved.sx).toBeLessThan(initial.sx);
    expect(moved.sx).toBeLessThanOrEqual(0);
    expect(moved.sx+moved.sw).toBeGreaterThanOrEqual(402);
    expect(pos.y).toBe(50);
  });
  it("starts a tall filled crop at the profile header", () => {
    const b = cropBounds(402,1200,720,1280,1,50,0,"cover");
    expect(b.sx).toBeCloseTo(0);
    expect(b.sy).toBeCloseTo(0);
    expect(b.sw).toBeCloseTo(402);
    expect(b.sh).toBeLessThan(1200);
  });
});

describe("ativação da gravação", () => {
  it("exige a flag explícita no aplicativo oficial", () => {
    const production = "https://appempreendajacomsoph.netlify.app";
    expect(supplierMediaWritesEnabled(undefined, production)).toBe(false);
    expect(supplierMediaWritesEnabled("false", production)).toBe(false);
    expect(supplierMediaWritesEnabled("true", production)).toBe(true);
  });

  it.each([
    "https://deploy-preview-37--appempreendajacomsoph.netlify.app",
    "https://deploy-preview-99--appempreendajacomsoph.netlify.app",
    "http://localhost:4173",
    "https://app.empreendajacomsoph.com.br.example.test",
  ])("mantém a gravação desativada em %s mesmo com flag", (origin) => {
    expect(supplierMediaWritesEnabled("true", origin)).toBe(false);
  });
});
