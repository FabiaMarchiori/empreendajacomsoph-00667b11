# Bolsas premium — segunda avaliação

Base: main publicada `5790cba5c4ee7bd69a9b6b8e548952d316c57f65` (PR #34). Branch nova e independente do PR #35.

## Escopo

Somente `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas`. O módulo separado de Bolsas e todas as demais categorias conservam o layout da produção. Home, banners, Central, grade geral de Categorias, perfis, hooks de dados, autenticação, Supabase e integrações não foram alterados.

## Alterações

- Cards próximos da proporção desktop da referência (1,57:1), conteúdo limitado a 1000 px, logos circulares de 76 px no topo (74 px no mobile e adaptação nos espaços menores), produtos à direita, rodapé com contatos e CTA.
- Três colunas desktop a partir de 1024 px, duas no tablet e uma no mobile; ambas as posições da sidebar verificadas em 1366 px.
- Dez produtos do novo RAR + seis anteriores, sem recoloração: WebP lossless 320/640 com transparência, removendo somente margens transparentes. Manifesto de origem e SHA-256 em `bolsas-premium-assets.json`.
- Sombras suaves por CSS nos produtos, sem modificar os arquivos. Seis gradientes equilibrados, cores estáveis por fornecedor.
- Distribuição determinística e balanceada: evita repetir imagens ou variantes muito semelhantes nos oito cards anteriores, cobrindo vizinhos na sequência e diretamente acima nas grades de uma, duas e três colunas. Reaplicada à ordem exibida após filtros/ordenação para evitar novas adjacências; imagens ilustrativas não representam especialidades/estoque.
- Busca por nome/código, filtros da categoria, favoritos existentes, ordenação, selo NOVO e contador dinâmico preservados. Contatos ausentes indisponíveis. Sem descrições fictícias.

## Histórico da Hero anterior (substituída)

O RAR adicional `Imagem da hero Bolsas.rar` trouxe o conjunto de bolsa bege/mochila preta/mala rosé e a bolsa preta com corrente (o mesmo PNG já contido no lote de produtos, conferido por SHA-256). Ambos foram usados na Hero anterior do piloto, sobrepostos em CSS conforme a referência, com arco turquesa discreto. Não há captura da interface, geração de imagem, corte de produtos, filtro de cor ou alteração da composição interna do conjunto. A otimização do conjunto preserva toda a tela original e transparência em WebP lossless 480/960. O PNG da bolsa preta já otimizado é reutilizado, sem download duplicado.

## Validação

Build, TypeScript app/node e lint dos arquivos alterados. Suíte pertinente: 195 aprovados, nove ignorados; mantida a exclusão jurídica preexistente de `src/legal/legal.test.tsx`, sem modificar esses arquivos. Oito testes específicos dos cards/configuração aprovados, incluindo variedade visual, estabilidade, contatos ausentes/seguros, favorito, perfil e logo definitivo.

Navegador em 320/360/390/430/768/1024/1366/1440, alturas desktop 768/900, ausência de overflow, proporção/logo/posição, imagens distintas nos vizinhos, favoritos após recarregar, busca, ordenação, contatos em janelas independentes, perfil correto, expiração dos selos sem perda de registros e categoria não piloto preservada. Dados fictícios e tráfego Supabase interceptado somente nos testes; nenhuma gravação real.

Sem merge ou publicação desta etapa. O PR #35 anterior continua em Draft e não deve ser publicado em paralelo com esta revisão.

## Correção de notebook com escala de exibição

O breakpoint anterior ativava três colunas somente a partir de 1024 pixels CSS. Reproduzida a prévia anterior em 1008 pixels CSS com escala de 4/3: duas colunas nos dois estados da sidebar, mesmo sem zoom de página. Isso demonstra o mecanismo compatível com a captura; a escala efetiva do Windows da usuária não foi medida.

O piloto agora usa três colunas também a partir de 900 pixels CSS quando há mouse/trackpad (`hover: hover` e `pointer: fine`), mantendo duas em tablets de toque abaixo de 1024. A regra de três colunas a partir de 1024 permanece. A mesma condição adapta os cards estreitos, sem cortar contatos ou CTA. Nenhuma imagem, dado, contato, logo ou outra página foi alterada nesta correção.

Verificação reproduzível: `node scripts/verify-pilot-breakpoints.mjs`; `NEWS_WIDTHS`, `NEWS_TOUCH`, `NEWS_SCALE`, `NEWS_PREVIEW_URL`, `NEWS_ARTIFACTS`. Casos locais: mouse em 390/768/900/1008/1024/1366/1440 e toque em 390/768/900/1008, com sidebar aberta/recolhida nos desktops. Build e TypeScript app/node aprovados.

## Revisão de acabamento e alternância das cores

- Gradientes com três camadas, brilho estático discreto e sombras de superfície mais profundas, preservando as seis cores aprovadas.
- Espaçamento horizontal de 20 px, vertical de 24 px no desktop/tablet e 18 px no mobile. Largura dos cards limitada ao próprio track, mantendo a correção 3/2/1 e notebooks com escala.
- Produtos de 34% para 37% da largura, área vertical ligeiramente ampliada, alinhamento ao piso da figura, sombra de contato sob a silhueta e sombra difusa. Logos permanecem grandes no topo; imagens originais não foram editadas.
- Cores distribuídas pela ordem visível, de forma determinística e balanceada. Famílias iguais não podem ocupar os três índices anteriores, evitando vizinhos diretos em uma, duas e três colunas. Magenta e coral pertencem à mesma família rosa. Filtros/ordenação recalculam apenas essa apresentação, nunca os dados. Ordenação de nomes iguais tem desempate pelo ID para manter estabilidade.
- Testes pertinentes: 196 aprovados, nove ignorados, mantendo a exclusão jurídica preexistente. Novo teste cobre IDs irregulares, filtros e ordenação. Build e TypeScript aprovados.

### Hero final recebida e aplicada

`Imagem da Hero.rar` forneceu `Conjunto Luxuoso de Malas e Bolsas.png` (1448 × 1086 RGBA). Aplicado byte a byte como único PNG da Hero, sem geração, recorte ou alteração dos pixels do arquivo, linha/arco azul, imagem sobreposta ou moldura. A proporção original é preservada com object-fit contain; o contêiner acompanha 4:3 com altura máxima de 240 px na revisão visual posterior. A pendência do arquivo foi resolvida. Cards, cores, logos e funcionalidades não foram modificados nesta substituição.


## Ajustes de fidelidade ao protótipo — superfícies, logos e iluminação

- Tons de superfície guiados pelos gradientes da referência local `Importadoras de Bolsas e Malas.png`: violeta #8E2A9E → #311C4D, turquesa #016A93 → #01304D, magenta #BC2679 → #3A1939, esmeralda #1C6F57 → #01312F, azul #00539F → #002A4E e rosa/coral #A82176 → #342542. Camadas de cor, luz superior, base iluminada e vinheta discreta, sem modificar a paleta de famílias.
- Anéis de 3 px com seis cores claras e halos próprios, derivados da variante do card; nada é aplicado à cor ou ao conteúdo dos logos originais.
- Produtos com `contrast(1.08) saturate(1.12) brightness(1.02)`, sombra de contato, sombra principal difusa e brilho ambiente discreto na cor do card. O arquivo de imagem continua intacto; o tratamento de apresentação foi explicitamente solicitado nesta etapa.
- Hero única mantida sem arco/pseudo-elemento; destaque ampliado no desktop e `contrast(1.05) saturate(1.06) brightness(1.03)` com sombra suave, conforme o novo pedido de brilho e presença. Proporção e transparência mantidas, sem filtros nos logos.
- Grade, dimensões dos logos, dados, textos, rotas, favoritos, filtros, contagens, contatos e permissões preservados. Somente CSS do piloto e roteiro de verificação visual alterados nesta etapa.
- Verificações: nove testes específicos existentes, build, TypeScript app/node e lint. Navegador confirma seis anéis distintos, ausência de filtro nos logos, produto com drop-shadow/saturação, uma única Hero sem arco, funcionamento dos contatos/favoritos e 3/2/1 colunas. Cenário adicional de 900/1008 pixels CSS com escala 4/3 e sidebar aberta/recolhida preservado.

## Lapidação final do acabamento existente

Etapa iniciada no commit `8ec4a66`, sem replicar os dois PNGs experimentais ou alterar sua seleção. Somente as duas folhas CSS de apresentação dos cards foram ajustadas no aplicativo; nenhum componente, hook, algoritmo de distribuição, imagem ou dado foi modificado.

- Contato ligeiramente mais firme junto à base, sombra difusa mais leve e luz elíptica com transparência gradual, sem base sólida.
- Acabamento atual e paleta preservados; transições do degradê suavizadas e iluminação alinhada à área de apoio do produto.
- Contraste/saturação com incrementos pequenos: coleção geral de 1.08/1.12 para 1.09/1.14; os dois PNGs de estúdio usam 1.025/1.035, preservando a sombra nativa e a transparência. Nenhum blur é aplicado à fotografia.
- Nome com mesma fonte, tamanho e peso; respiro entre nome/código de 5 para 7 px, código com peso 500 e algarismos tabulares. Ajuste de 2 px no alinhamento do bloco textual. Medidas externas, padding do card, logo e produto preservadas.
- Aros mantidos grandes e com a mesma paleta; halo suavizado. Logos originais sem filtro.

Regressão: comparação de todo o HTML dos 72 cards das fixtures, largura/altura, dimensões do logo, fonte da Hero, filtro da Hero, tracks e gaps da grid antes/depois em 390/430/768/1366/1440. Tudo idêntico, exceto os estilos de acabamento intencionalmente ajustados. Verificados também overflow e contatos/favoritos/perfil. Capturas aproximadas e de página usam somente dados isolados de teste.

O roteiro `verify-two-studio-cards.mjs` continua verificando markup e medidas; `STUDIO_STRICT_SURFACES=1` restaura a comparação histórica estrita de estilos para a etapa inicial de dois cards. O roteiro atual `verify-pilot-final-polish.mjs` recebe `POLISH_BASELINE` com os snapshots anteriores desta revisão e comprova preservação integral da estrutura e da Hero.

PR #36 em Draft, sem merge ou publicação em produção. Aprovação visual ainda necessária.
