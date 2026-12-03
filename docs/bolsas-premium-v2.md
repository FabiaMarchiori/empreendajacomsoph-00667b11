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

## Hero fornecida e aplicada

O RAR adicional `Imagem da hero Bolsas.rar` trouxe o conjunto de bolsa bege/mochila preta/mala rosé e a bolsa preta com corrente (o mesmo PNG já contido no lote de produtos, conferido por SHA-256). Ambos são usados exclusivamente na Hero do piloto, sobrepostos em CSS conforme a referência, com arco turquesa discreto. Não há captura da interface, geração de imagem, corte de produtos, filtro de cor ou alteração da composição interna do conjunto. A otimização do conjunto preserva toda a tela original e transparência em WebP lossless 480/960. O PNG da bolsa preta já otimizado é reutilizado, sem download duplicado.

## Validação

Build, TypeScript app/node e lint dos arquivos alterados. Suíte pertinente: 195 aprovados, nove ignorados; mantida a exclusão jurídica preexistente de `src/legal/legal.test.tsx`, sem modificar esses arquivos. Oito testes específicos dos cards/configuração aprovados, incluindo variedade visual, estabilidade, contatos ausentes/seguros, favorito, perfil e logo definitivo.

Navegador em 320/360/390/430/768/1024/1366/1440, alturas desktop 768/900, ausência de overflow, proporção/logo/posição, imagens distintas nos vizinhos, favoritos após recarregar, busca, ordenação, contatos em janelas independentes, perfil correto, expiração dos selos sem perda de registros e categoria não piloto preservada. Dados fictícios e tráfego Supabase interceptado somente nos testes; nenhuma gravação real.

Sem merge ou publicação desta etapa. O PR #35 anterior continua em Draft e não deve ser publicado em paralelo com esta revisão.

## Correção de notebook com escala de exibição

O breakpoint anterior ativava três colunas somente a partir de 1024 pixels CSS. Reproduzida a prévia anterior em 1008 pixels CSS com escala de 4/3: duas colunas nos dois estados da sidebar, mesmo sem zoom de página. Isso demonstra o mecanismo compatível com a captura; a escala efetiva do Windows da usuária não foi medida.

O piloto agora usa três colunas também a partir de 900 pixels CSS quando há mouse/trackpad (`hover: hover` e `pointer: fine`), mantendo duas em tablets de toque abaixo de 1024. A regra de três colunas a partir de 1024 permanece. A mesma condição adapta os cards estreitos, sem cortar contatos ou CTA. Nenhuma imagem, dado, contato, logo ou outra página foi alterada nesta correção.

Verificação reproduzível: `node scripts/verify-pilot-breakpoints.mjs`; `NEWS_WIDTHS`, `NEWS_TOUCH`, `NEWS_SCALE`, `NEWS_PREVIEW_URL`, `NEWS_ARTIFACTS`. Casos locais: mouse em 390/768/900/1008/1024/1366/1440 e toque em 390/768/900/1008, com sidebar aberta/recolhida nos desktops. Build e TypeScript app/node aprovados.
