# Acervo tratado e acabamento premium — PR #36

Escopo: `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas`, exclusivamente.

## Arquivos recebidos e preservação

Os dois lotes contêm 40 artes distintas: 36 WebPs numerados e quatro PNGs adicionais. Cinco PNGs têm a mesma versão correspondente em WebP; o arquivo 18 também veio nos dois lotes. Esses duplicados não foram contados novamente. O pedido menciona 37 imagens e, em outro título, 45; o total efetivamente recebido/aplicado é 40.

O registro ativo `bags-studio-assets.ts` importa somente as artes desses dois lotes, em `src/assets/suppliers/categories/bolsas/treated/`. As 49 anteriores saíram da distribuição ativa. Nenhum arquivo antigo compartilhável foi excluído.

Há 80 versões WebP lossless em 320/640 px, somando aproximadamente 14,16 MB. O redimensionamento considera todo o canvas original, inclusive transparências e sombras. Não houve recorte, espelhamento, recoloração, regeneração ou mudança de proporção. Cada saída foi decodificada e comparada pixel a pixel com o RGBA redimensionado. Origens/hashes/dimensões: `bolsas-treated-assets.json`.

## Especialidades e estabilidade

`bags-supplier-specialties.ts` registra os 16 IDs confirmados pelo usuário, conferidos por consulta SQL somente de leitura. Relação completa, com arquivo atribuído: `bolsas-mapeamento-16.md`.

Compatibilidade tem prioridade sobre variedade: mochilas, escolares, bolsas ou malas/conjuntos conforme a indicação. Os campos expostos pelo cadastro atual não fornecem uma especialidade mais específica para os demais fornecedores; para eles, as imagens continuam ilustrativas da categoria, sem inferências pelo nome ou afirmações sobre estoque.

A atribuição é calculada com o catálogo completo, em ordem canônica e com desempate por ID. Busca, favoritos, novidades e ordenação apenas selecionam/reordenam esses registros; não recalculam suas imagens. A mesma entrada produz o mesmo resultado a cada carregamento. O algoritmo afasta repetições, modelos, tipos e cores semelhantes, sem sacrificar compatibilidade comercial.

## CSS recuperado e complementado

Base recuperada dos dois testes em `8ec4a66` e `be1ea59`, centralizada em `supplier-studio-finish.css`:

- Magenta: `#B82783 / #70245F / #24152F`; turquesa: `#008FA4 / #075466 / #082331`.
- Degradê linear e dois radiais originais, iluminação horizontal, alinhamento inferior do produto e aros por cor.
- Produtos a 44% da largura, `object-fit: contain`, sem alterar a orientação tratada.

As três camadas de fundo originais foram preservadas como base. Somaram-se três camadas ambientais: escurecimento das bordas inferiores, ponto de luz superior e reflexo suave. São seis camadas no total, preservando a paleta existente. As quatro outras cores utilizam esse mesmo acabamento, com seus tons previamente aprovados.

Os filtros de contraste/saturação/brilho dos produtos foram removidos por exigência do novo pedido. O contato CSS foi suavizado para não duplicar excessivamente a sombra já incorporada às imagens. A Hero mantém exatamente o arquivo original; recebeu somente uma superfície difusa por CSS, sem arco ou moldura. Também não recebe filtro de cor.

Nomes longos no desktop ocupam a coluna esquerda abaixo do logo quando necessário, preservando as palavras, fonte, dimensões e espaçamentos gerais da grade. Não há novas descrições comerciais.

## Validação e entrega

- Build, TypeScript app/node e ESLint dos componentes alterados.
- 38 testes pertinentes passaram: apresentações, mapeamento dos 16 IDs, estabilidade, pesquisa, contatos, logos, novidades/30 dias e perfil.
- Navegador: catálogo inteiro de 72 fornecedores, 40 fontes novas, seis camadas CSS, produtos sem filtros de cor, sem duplicação de IDs ou overflow.
- Desktop 1366×768 e 1440×900: três colunas, sidebar expandida/recolhida. Tablet: duas. Mobile: uma.
- Troca de ordenação, pesquisa, favoritos/reload e filtro NOVO preservam as imagens por ID.
- WhatsApp/Instagram/Maps abrem separadamente; CTA usa o perfil real por ID. Outra categoria mantém sua interface anterior.
- Capturas renderizadas no preview usando snapshot real de fornecedores e logos. A conta autenticada e favoritos são isolados no navegador; nenhuma escrita no banco. A barra externa da Netlify é ocultada apenas na captura.

Sem mudanças em APIs, banco, RLS, autenticação, assinaturas, permissões, integrações, Home, Central, banners ou outras categorias. Sem merge ou produção.

Verificador atual: `scripts/verify-bags-treated-catalog.mjs`, com `BAGS_CATALOG` apontando para um snapshot de leitura dos fornecedores. Nenhum dado de autenticação real é necessário.
