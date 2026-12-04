/** User-confirmed specialties, resolved against existing supplier row IDs.
 * Names are documentation only: runtime matching uses IDs, never spelling.
 * No specialty is inferred from any other supplier's name.
 */
export const bagsSupplierSpecialties: Readonly<Record<number, { name: string; kinds: readonly string[] }>> = {
  75: { name: "ALVARO ATACADÃO", kinds: ["backpack"] },
  66: { name: "ATEF DISTRIBUIDORA", kinds: ["backpack"] },
  72: { name: "CECE´S BAG", kinds: ["backpack"] },
  64: { name: "FERNET", kinds: ["school-backpack"] },
  65: { name: "JM CRIANCAS", kinds: ["school-backpack"] },
  59: { name: "NIPO CENTER", kinds: ["backpack"] },
  76: { name: "PACIFIC MOCHILAS", kinds: ["backpack"] },
  380: { name: "BIRÔSHOP", kinds: ["handbag"] },
  381: { name: "CHENSON BOLSAS", kinds: ["handbag"] },
  395: { name: "JACK BOLSAS", kinds: ["handbag"] },
  373: { name: "LKS BOLSAS", kinds: ["handbag"] },
  360: { name: "MINIMODA", kinds: ["handbag"] },
  369: { name: "TOQUE ESTILO", kinds: ["handbag"] },
  365: { name: "VERYRIO OFICIAL", kinds: ["handbag"] },
  60: { name: "AMANDA MALAS", kinds: ["suitcase", "luggage-set"] },
  55: { name: "CIAC MALAS", kinds: ["suitcase", "luggage-set"] },
};
