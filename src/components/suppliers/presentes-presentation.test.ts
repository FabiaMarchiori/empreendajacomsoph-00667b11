import { describe, expect, it } from "vitest";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { presentesIllustrations, presentesApprovedArtwork } from "./presentes-assets";

const catalog = [{"id": 481, "nome_loja": "ADAY MODAS"}, {"id": 453, "nome_loja": "ARMARINHOS QUEIROZ"}, {"id": 80, "nome_loja": "ATACADO BRINQUEDOS"}, {"id": 283, "nome_loja": "ATACADO JANDAIA"}, {"id": 82, "nome_loja": "ATEF DISTRIBUIDORA"}, {"id": 306, "nome_loja": "BRASWU"}, {"id": 81, "nome_loja": "BRINKANDO ATACADISTA"}, {"id": 97, "nome_loja": "BRINQUEDOS SÃO MARCUS"}, {"id": 288, "nome_loja": "CASA NOBRE"}, {"id": 293, "nome_loja": "CASANOVA"}, {"id": 79, "nome_loja": "CENTRAL DA PELÚCIA"}, {"id": 98, "nome_loja": "CENTRAL DOS BRINQUEDOS"}, {"id": 482, "nome_loja": "CIM TOYS OFICIAL"}, {"id": 83, "nome_loja": "DANTAS PRESENTES"}, {"id": 91, "nome_loja": "DISTRIBUIDORA DE BRINQUEDOS"}, {"id": 85, "nome_loja": "ECOODA OFFICIAL"}, {"id": 424, "nome_loja": "E•MI•ACESSÓRIOS"}, {"id": 88, "nome_loja": "FERNET"}, {"id": 84, "nome_loja": "FOFO BRINQUEDOS"}, {"id": 99, "nome_loja": "FREE FREE"}, {"id": 95, "nome_loja": "GOLDEN MAYA"}, {"id": 92, "nome_loja": "ISSAM DISTRIBUIDORA"}, {"id": 93, "nome_loja": "JCCOLECIONÁVEIS"}, {"id": 242, "nome_loja": "KIBICHINHOS"}, {"id": 90, "nome_loja": "LOJA DE UM TUDO"}, {"id": 89, "nome_loja": "MF BRINQUEDOS"}, {"id": 77, "nome_loja": "MINAS DE PRESENTES"}, {"id": 483, "nome_loja": "MONISH IMPORTS (TOYKING OFICIAL)"}, {"id": 96, "nome_loja": "MUNDO DOS BRINQUEDOS"}, {"id": 298, "nome_loja": "NIPO CENTER ATACADISTA"}, {"id": 487, "nome_loja": "ɴᴀꜱꜱɪᴍ ɪᴍᴘᴏʀᴛꜱ | ɪᴍᴘᴏʀᴛᴀᴅᴏʀᴀ"}, {"id": 323, "nome_loja": "REI DOS COLECIONADORES"}, {"id": 94, "nome_loja": "RIZZO EMBALAGENS E FESTAS"}, {"id": 486, "nome_loja": "SPIDER IMPORT"}, {"id": 239, "nome_loja": "SUSU BRINQUEDO"}, {"id": 237, "nome_loja": "TABATA ATACADO (JUSTIN CHEN)"}, {"id": 78, "nome_loja": "TIKTOY"}, {"id": 219, "nome_loja": "TONINHO PELÚCIA"}, {"id": 294, "nome_loja": "VPA ATACADISTA"}, {"id": 218, "nome_loja": "WEI WEI"}, {"id": 488, "nome_loja": "WEI WEI VARIEDADES"}, {"id": 321, "nome_loja": "YX ACESSORIOS"}];
describe("gifts and plush reuse the approved premium presentation", () => {
  it("covers all 42 real IDs with 18 models and stable associations", () => {
    const assigned = createSupplierPresentations("presentes-e-pelucias", catalog);
    expect(assigned.size).toBe(42);
    expect(presentesIllustrations).toHaveLength(18);
    const counts = new Map<string, number>();
    for (const [id, value] of assigned) {
      const key = value.illustration?.key ?? "";
      expect(key).toBe(presentesApprovedArtwork[id]);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const ordered = [...catalog].sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id);
    for (let i = 0; i < ordered.length; i++) for (const gap of [1, 2, 3]) if (i >= gap) {
      const current = assigned.get(ordered[i].id)?.illustration;
      const previous = assigned.get(ordered[i - gap].id)?.illustration;
      expect(current?.family).not.toBe(previous?.family);
      expect(current?.color === "brown" && previous?.color === "brown").toBe(false);
    }
    expect(assigned.get(79)?.illustration?.key).toBe("panda");
    expect(assigned.get(242)?.illustration?.key).toBe("capivara-bandana");
    expect(assigned.get(219)?.illustration?.key).toBe("coelho-cinza");
    expect(assigned.get(83)?.illustration?.key).toBe("caneca-turquesa");
    expect([...assigned.values()].filter(p => p.illustration?.kind === "plush")).toHaveLength(18);
    for (let i = 0; i < ordered.length; i++) for (let j = 0; j < i; j++) {
      if (assigned.get(ordered[i].id)?.illustration?.key === assigned.get(ordered[j].id)?.illustration?.key) expect(i - j).toBeGreaterThanOrEqual(12);
    }
    expect(counts.size).toBe(18);
    expect([...counts.values()].filter(n => n === 2)).toHaveLength(12);
    expect([...counts.values()].filter(n => n === 3)).toHaveLength(6);
    expect(createSupplierPresentations("presentes-e-pelucias", [...catalog].reverse())).toEqual(assigned);
  });
  it("uses the supplied panoramic Hero and exactly the approved product fit", () => {
    const config = getSupplierCategoryPresentation("presentes-e-pelucias");
    expect(config.title).toBe("Presentes e Pelúcias");
    expect(config.hero).toContain("presentes-hero-premium.webp");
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
