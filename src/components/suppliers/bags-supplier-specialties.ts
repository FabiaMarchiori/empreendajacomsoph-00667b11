/** User-confirmed specialties resolved by existing IDs. Names document the rule only.
 * Artwork remains illustrative, never an inventory claim. */
export const bagsSupplierSpecialties: Readonly<Record<number, { name: string; kinds: readonly string[]; preferredKey?: string }>> = {
  75: {"name": "ALVARO ATACADÃO", "kinds": ["backpack"], "preferredKey": "28-mochila-preta-executiva"},
  66: {"name": "ATEF DISTRIBUIDORA", "kinds": ["backpack"], "preferredKey": "03-mochila-cinza-marrom"},
  72: {"name": "CECE´S BAG", "kinds": ["backpack"], "preferredKey": "11-mochila-preta-faixa-caramelo"},
  64: {"name": "FERNET", "kinds": ["school-backpack"], "preferredKey": "34-mochila-escolar-amarela"},
  65: {"name": "JM CRIANCAS", "kinds": ["school-backpack"], "preferredKey": "36-mochila-escolar-azul-rosa"},
  59: {"name": "NIPO CENTER", "kinds": ["backpack"], "preferredKey": "02-mochila-urbana-oliva"},
  76: {"name": "PACIFIC MOCHILAS", "kinds": ["backpack"], "preferredKey": "11-mochila-preta-faixa-caramelo"},
  380: {"name": "BIRÔSHOP", "kinds": ["handbag"], "preferredKey": "32-bolsa-tote-bege"},
  381: {"name": "CHENSON BOLSAS", "kinds": ["handbag"], "preferredKey": "20-bolsa-rosa-duas-alcas"},
  395: {"name": "JACK BOLSAS", "kinds": ["handbag"], "preferredKey": "12-bolsa-bege-classica"},
  373: {"name": "LKS BOLSAS", "kinds": ["handbag"], "preferredKey": "01-bolsa-rosa-estruturada"},
  360: {"name": "MINIMODA", "kinds": ["handbag"], "preferredKey": "19-bolsa-rosa-corrente-longa"},
  369: {"name": "TOQUE ESTILO", "kinds": ["handbag"], "preferredKey": "bolsa-luxuosa-borgonha-com-detalhes-dourados-1"},
  365: {"name": "VERYRIO OFICIAL", "kinds": ["handbag"], "preferredKey": "15-bolsa-preta-corrente"},
  60: {"name": "AMANDA MALAS", "kinds": ["suitcase", "luggage-set"], "preferredKey": "27-mala-rose-classica"},
  55: {"name": "CIAC MALAS", "kinds": ["suitcase", "luggage-set"], "preferredKey": "23-conjunto-tres-malas-rose"},
};

/** Generic visual compatibility with category words explicitly present in registered names.
 * This is not a verified specialty or an inventory claim; ID matching stays stable.
 */
export const bagsCommercialNameHints: Readonly<Record<number, { name: string; kinds: readonly string[] }>> = {
  394: { name: "ALEX MALAS", kinds: ["suitcase", "luggage-set"] },
  384: { name: "ANNA BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  370: { name: "BOLSA MODA", kinds: ["handbag", "duffel", "briefcase"] },
  374: { name: "BOLSAS DA HELENA", kinds: ["handbag", "duffel", "briefcase"] },
  442: { name: "CELY BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  444: { name: "DUALY BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  445: { name: "ELI BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  383: { name: "FU BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  375: { name: "HELENA BOLSA", kinds: ["handbag", "duffel", "briefcase"] },
  443: { name: "IMPÉRIO DAS BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  401: { name: "JI BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  446: { name: "JR MALAS", kinds: ["suitcase", "luggage-set"] },
  61: { name: "LA FENICE | BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  376: { name: "LESSA CINTOS E BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  402: { name: "LUCY BOLSA", kinds: ["handbag", "duffel", "briefcase"] },
  68: { name: "LUIZA BOLSINHAS/ZS FACTORY", kinds: ["handbag", "duffel", "briefcase"] },
  56: { name: "MAXTOY MALAS E MOCHILAS", kinds: ["backpack", "school-backpack", "suitcase", "luggage-set"] },
  397: { name: "MAYA BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  392: { name: "ORIGAMI BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  57: { name: "SILVIA MOCHILAS", kinds: ["backpack", "school-backpack"] },
  400: { name: "SNAILS BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  58: { name: "THE GUSTA MOCHILAS", kinds: ["backpack", "school-backpack"] },
  382: { name: "VIANCCI BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
  372: { name: "XK BOLSAS", kinds: ["handbag", "duffel", "briefcase"] },
};
