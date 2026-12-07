import { describe, expect, it } from "vitest";
import { createSupplierPresentations, distributeSupplierTones, getSupplierCategoryPresentation } from "./category-presentation";
import { joiasIllustrations, joiasApprovedArtwork } from "./joias-assets";

const catalog = [{"id": 221, "nome_loja": "24K FOLHEADOS"}, {"id": 50, "nome_loja": "ALEXANDRE BIJUX"}, {"id": 416, "nome_loja": "ARTHUR FOLHEADOS"}, {"id": 417, "nome_loja": "BIJU TOTAL"}, {"id": 341, "nome_loja": "BRAZZAN"}, {"id": 290, "nome_loja": "C&B BIJOUX OFICIAL"}, {"id": 337, "nome_loja": "CELIA & JUNIOR ACESSORIOS"}, {"id": 418, "nome_loja": "CELY FOLHEADOS"}, {"id": 331, "nome_loja": "CLAUDIA BIJOUTERIAS"}, {"id": 351, "nome_loja": "CRIATIVA BIJOUX"}, {"id": 280, "nome_loja": "DAFU"}, {"id": 214, "nome_loja": "DANILO BIJOUTERIAS"}, {"id": 419, "nome_loja": "DANILO BIJUTERIA"}, {"id": 348, "nome_loja": "DAYANNE BIJUS"}, {"id": 420, "nome_loja": "DEL PRATA"}, {"id": 340, "nome_loja": "DEUSA BIJOUTERIAS"}, {"id": 434, "nome_loja": "E&M AÇO INOXIDÁVEL"}, {"id": 267, "nome_loja": "ESCALANTE ACESSORIOS E BIJOUX"}, {"id": 228, "nome_loja": "FELICITY ACESSORIOS"}, {"id": 333, "nome_loja": "GABYJOIAS"}, {"id": 52, "nome_loja": "GEMERSON BIJOUX"}, {"id": 258, "nome_loja": "HEBROM JOIAS"}, {"id": 45, "nome_loja": "HLL BIJOUX OFICIAL"}, {"id": 44, "nome_loja": "IAMO"}, {"id": 421, "nome_loja": "JC IMPORT"}, {"id": 425, "nome_loja": "JOÃO & MARIA FOLHEADOS"}, {"id": 422, "nome_loja": "JOHN BIJUS"}, {"id": 475, "nome_loja": "JONALISSA BIJOUX"}, {"id": 423, "nome_loja": "JOTA BRUTOS E ACESSÓRIOS"}, {"id": 426, "nome_loja": "JUNPRESS BIJOUX"}, {"id": 255, "nome_loja": "JY SEMIJOIAS"}, {"id": 330, "nome_loja": "LAURA BIJOUX"}, {"id": 253, "nome_loja": "LÉO BIJOUX"}, {"id": 51, "nome_loja": "LOKAL BIJU"}, {"id": 222, "nome_loja": "MAJU FOLHEADOS"}, {"id": 42, "nome_loja": "MAMA BIJOUX E ACESSÓRIOS"}, {"id": 339, "nome_loja": "MARCIA BIJUTERIAS"}, {"id": 229, "nome_loja": "MARIANABIJUS"}, {"id": 263, "nome_loja": "MELL BIJOUX"}, {"id": 427, "nome_loja": "MILENA BIJOUX"}, {"id": 46, "nome_loja": "MONALISA BIJUTERIAS"}, {"id": 428, "nome_loja": "NEGO BIJOUX"}, {"id": 43, "nome_loja": "NITESCOBELEZA"}, {"id": 441, "nome_loja": "ÓTIMO BIJUX"}, {"id": 332, "nome_loja": "PANDA GLOW"}, {"id": 429, "nome_loja": "PHD BIJUTERIAS"}, {"id": 430, "nome_loja": "PIMENTA ROSA"}, {"id": 431, "nome_loja": "PLB IMPORTADORA"}, {"id": 432, "nome_loja": "PONTO DO BERLOQUE"}, {"id": 433, "nome_loja": "PRAIMUS"}, {"id": 54, "nome_loja": "PRATA DE 15 REAIS"}, {"id": 235, "nome_loja": "PRATAMANIA"}, {"id": 435, "nome_loja": "R. A. I. BIJOUX"}, {"id": 436, "nome_loja": "RAINHA BIJOUX"}, {"id": 254, "nome_loja": "SHUYI FOLHEADOS"}, {"id": 53, "nome_loja": "SKY FOLHEADOS"}, {"id": 41, "nome_loja": "SOCORRO BIJOUX"}, {"id": 437, "nome_loja": "SOPHIE FUNDIÇÃO"}, {"id": 438, "nome_loja": "SUNDAY ACESSÓRIOS"}, {"id": 49, "nome_loja": "TOP SEMIJOIAS OFICIAL"}, {"id": 48, "nome_loja": "VITÓRIA BRUTO"}, {"id": 349, "nome_loja": "WILL BIJOUX"}, {"id": 338, "nome_loja": "YI-WU BIJUTERIAS"}, {"id": 440, "nome_loja": "YZL 105"}];
describe("jewelry reuse the approved premium presentation", () => {
  it("covers all 64 real IDs with 24 models and stable associations", () => {
    const assigned = createSupplierPresentations("bijouterias-e-semijoias", catalog);
    expect(assigned.size).toBe(64);
    expect(joiasIllustrations).toHaveLength(24);
    const counts = new Map<string, number>();
    for (const [id, value] of assigned) {
      const key = value.illustration?.key ?? "";
      expect(key).toBe(joiasApprovedArtwork[id]);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    const ordered = [...catalog].sort((a, b) => a.nome_loja.localeCompare(b.nome_loja, "pt-BR", { numeric: true }) || a.id - b.id);
    for (let i = 0; i < ordered.length; i++) for (const gap of [1, 2, 3]) if (i >= gap) {
      const current = assigned.get(ordered[i].id)?.illustration;
      const previous = assigned.get(ordered[i - gap].id)?.illustration;
      expect(current?.family).not.toBe(previous?.family);
      expect(current?.color === "blue" && previous?.color === "blue").toBe(false);
    }
    expect(assigned.get(54)?.illustration?.color).toBe("silver");
    expect(assigned.get(235)?.illustration?.color).toBe("silver");
    expect(assigned.get(221)?.illustration?.kind).toBe("earrings");
    expect([...assigned.values()].filter(p => p.illustration?.family === "bee")).toHaveLength(7);
    for (let i = 0; i < ordered.length; i++) for (let j = 0; j < i; j++) {
      if (assigned.get(ordered[i].id)?.illustration?.key === assigned.get(ordered[j].id)?.illustration?.key) expect(i - j).toBeGreaterThanOrEqual(16);
    }
    const tones = distributeSupplierTones(ordered);
    const pairs = ordered.map(s => `${assigned.get(s.id)?.illustration?.key}:${tones.get(s.id)}`);
    expect(new Set(pairs).size).toBe(64);
    expect(counts.size).toBe(24);
    expect([...counts.values()].filter(n => n === 2)).toHaveLength(8);
    expect([...counts.values()].filter(n => n === 3)).toHaveLength(16);
    expect(createSupplierPresentations("bijouterias-e-semijoias", [...catalog].reverse())).toEqual(assigned);
  });
  it("uses the supplied panoramic Hero and exactly the approved product fit", () => {
    const config = getSupplierCategoryPresentation("bijouterias-e-semijoias");
    expect(config.title).toBe("Bijouterias e Semijoias");
    expect(config.hero).toContain("joias-hero-premium.webp");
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
