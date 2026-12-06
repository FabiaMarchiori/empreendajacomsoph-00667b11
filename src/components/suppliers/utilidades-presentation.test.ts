import { describe, expect, it } from "vitest";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { utilidadesIllustrations, utilidadesApprovedArtwork } from "./utilidades-assets";

const catalog = [{"id": 493, "nome_loja": "123ÚTIL"}, {"id": 216, "nome_loja": "A&E UTILIDADES"}, {"id": 265, "nome_loja": "AILTON DESIGN"}, {"id": 303, "nome_loja": "ATEF DISTRIBUIDORA"}, {"id": 271, "nome_loja": "ÁTOMO"}, {"id": 494, "nome_loja": "BM36 CIE LTDA"}, {"id": 304, "nome_loja": "BRASWU"}, {"id": 287, "nome_loja": "CASA NOBRE"}, {"id": 292, "nome_loja": "CASANOVA"}, {"id": 343, "nome_loja": "CAZA.Z"}, {"id": 251, "nome_loja": "COMERCIAL GOMES"}, {"id": 318, "nome_loja": "DANTAS PRESENTES"}, {"id": 495, "nome_loja": "DOURAL LOJAS"}, {"id": 297, "nome_loja": "ECOODA OFFICIAL"}, {"id": 266, "nome_loja": "ESPACO AGORA AGORA"}, {"id": 317, "nome_loja": "FERNET"}, {"id": 223, "nome_loja": "GJ PRESENTES"}, {"id": 320, "nome_loja": "GOLDEN MAYA"}, {"id": 284, "nome_loja": "ISSAM DISTRIBUIDORA"}, {"id": 497, "nome_loja": "LILA HOME"}, {"id": 264, "nome_loja": "MARZZALLO PRESENTES"}, {"id": 498, "nome_loja": "NIAZI CHOHFI"}, {"id": 300, "nome_loja": "NIPO CENTER ATACADISTA"}, {"id": 499, "nome_loja": "WELLMIX"}, {"id": 259, "nome_loja": "XDX INOX OFICIAL"}, {"id": 467, "nome_loja": "ZEIN IMPORTADORA"}];
describe("domestic utilities reuse the approved premium presentation", () => {
  it("covers all 26 real IDs with 17 models and stable associations", () => {
    const assigned = createSupplierPresentations("utilidades-domesticas", catalog);
    expect(assigned.size).toBe(26);
    expect(utilidadesIllustrations).toHaveLength(17);
    const counts = new Map<string, number>();
    for (const [id, value] of assigned) {
      const key = value.illustration?.key ?? "";
      expect(key).toBe(utilidadesApprovedArtwork[id]);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const ordered = [...catalog].sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id);
    for (let i = 0; i < ordered.length; i++) for (const gap of [1, 2, 3]) if (i >= gap) {
      expect(assigned.get(ordered[i].id)?.illustration?.family).not.toBe(assigned.get(ordered[i - gap].id)?.illustration?.family);
    }
    expect(assigned.get(216)?.illustration?.kind).toBe("cookware");
    expect(assigned.get(259)?.illustration?.kind).toBe("dish-rack");
    expect(assigned.get(318)?.illustration?.kind).toBe("cup-saucer");
    expect(counts.size).toBe(17);
    expect([...counts.values()].filter(n => n === 2)).toHaveLength(9);
    expect([...counts.values()].filter(n => n === 1)).toHaveLength(8);
    expect(createSupplierPresentations("utilidades-domesticas", [...catalog].reverse())).toEqual(assigned);
  });
  it("uses the supplied panoramic Hero and exactly the approved product fit", () => {
    const config = getSupplierCategoryPresentation("utilidades-domesticas");
    expect(config.title).toBe("Utilidades Domésticas");
    expect(config.hero).toContain("utilidades-hero-premium.webp");
    expect(config.heroSize).toEqual([2172, 724]);
    expect(config.productFit).toEqual(getSupplierCategoryPresentation("aviamentos-armarinhos-e-artesanato").productFit);
    expect(config.heroCopyDesktopShift).toBeUndefined();
    expect(config.preloadHero).toBe(true);
  });
  it("retains the existing neighboring color separation", () => {
    const tones = [...distributeSupplierTones(catalog).values()].map(t => t === "coral" ? "magenta" : t);
    for (let i = 0; i < tones.length; i++) for (const gap of [1, 2, 3]) if (i >= gap) expect(tones[i]).not.toBe(tones[i - gap]);
  });
});
