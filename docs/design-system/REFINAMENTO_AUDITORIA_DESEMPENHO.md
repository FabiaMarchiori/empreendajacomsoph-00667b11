# Auditoria de desempenho — EmpreendaJá com Soph

Medições de laboratório em 9 de dezembro de 2026. A auditoria examinou o build de produção local da base `4c3da00`, servido pelo Vite Preview, em Chromium headless a 1366 × 768 e em emulação móvel a 402 × 768. Cada página teve uma abertura em contexto vazio e uma segunda abertura no mesmo contexto. Foram usados 120 registros fictícios, respostas Supabase interceptadas com 80 ms de latência simulada e service worker bloqueado. A API real e os dados de usuários ficaram fora do ensaio.

Os números são amostras individuais, sensíveis à carga compartilhada da máquina. O LCP é o último valor observado até cerca de um segundo após `load`. A coluna de bloqueio soma o excedente de 50 ms das tarefas longas após a primeira pintura de conteúdo nessa janela. É uma aproximação de TBT de laboratório, sem equivalência com uma execução completa do Lighthouse. Não houve amostra de interações representativa para estimar INP. O evento `load` pode ocorrer antes da renderização autenticada.

## Navegação direta no build local

As duplas são abertura com cache vazio → segunda abertura no mesmo navegador. O volume inclui requisições concluídas na janela, com cabeçalhos e respostas de teste. As colunas de CLS e bloqueio mostram a primeira abertura.

| Página | Dispositivo | Load (ms) | LCP (ms) | CLS | Bloqueio (ms) | Requisições | Transferência (KiB) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | desktop | 266 → 80 | 1000 → 468 | 0.048 | 0 | 41 → 33 | 2573 → 50 |
| Home | mobile | 229 → 53 | 840 → 400 | 0.163 | 2 | 40 → 33 | 2499 → 123 |
| Central de Fornecedores | desktop | 311 → 67 | 1052 → 492 | 0.043 | 86 | 37 → 30 | 7246 → 49 |
| Central de Fornecedores | mobile | 293 → 67 | 1188 → 648 | 0.158 | 58 | 37 → 30 | 7246 → 49 |
| Importadoras 25 de Março | desktop | 291 → 74 | 948 → 492 | 0.041 | 12 | 32 → 24 | 1518 → 49 |
| Importadoras 25 de Março | mobile | 331 → 53 | 900 → 672 | 0.090 | 17 | 32 → 24 | 1518 → 49 |
| Categorias | desktop | 316 → 121 | 832 → 488 | 0.000 | 0 | 36 → 30 | 1491 → 15 |
| Categorias | mobile | 181 → 52 | 728 → 680 | 0.000 | 0 | 36 → 30 | 1491 → 15 |
| Bolsas, Mochilas e Malas | desktop | 279 → 58 | 888 → 364 | 0.008 | 74 | 33 → 25 | 1783 → 49 |
| Bolsas, Mochilas e Malas | mobile | 174 → 68 | 628 → 336 | 0.208 | 27 | 33 → 25 | 1783 → 49 |
| Bijuterias e Semijoias | desktop | 299 → 90 | 876 → 440 | 0.008 | 82 | 33 → 25 | 1534 → 49 |
| Bijuterias e Semijoias | mobile | 171 → 57 | 628 → 320 | 0.208 | 21 | 33 → 25 | 1534 → 49 |
| Detalhe do fornecedor | desktop | 288 → 172 | 1100 → 672 | 0.011 | 2 | 20 → 14 | 951 → 3 |
| Detalhe do fornecedor | mobile | 209 → 54 | 972 → 536 | 0.125 | 0 | 25 → 19 | 5600 → 4 |

## Evidências e causas

- **Imagens dominam a abertura fria da Central e do detalhe mobile.** Na Central, 16 requisições de imagem somaram 6.684 KiB de 7.246 KiB. Entre as artes da Central, Infantil transferiu 671 KiB, Masculina 601 KiB, Moda Íntima 558 KiB e Fitness 478 KiB. No detalhe mobile, imagens somaram 5.116 KiB, com cinco PNGs do menu inferior que transferiram de 755 a 1.038 KiB cada. A imagem do atalho Home mede 1.254 × 1.254 px e foi renderizada a aproximadamente 74 × 63 px. O atributo de lazy loading estava presente e a proximidade da área visível levou o Chromium a carregar esses itens. O logotipo, com 1.373 × 593 px, transferiu 467 KiB e apareceu no cabeçalho desktop a aproximadamente 148 × 64 px.
- **As artes principais não explicam sozinhas o volume da Central.** Home, Hub, Categorias, Bolsas e Bijuterias transferiram respectivamente 205, 116, 103, 187 e 239 KiB para suas Heroes WebP. A da Home tem 1.916 × 821 px e ocupou aproximadamente 1.110 × 329 px no desktop e 402 × 169 px no mobile. Na Central, a Hero de 2.172 × 724 px ocupou cerca de 1.062 × 276 px no desktop. Home e Central usam carregamento imediato na Hero; cards de Categorias e fornecedores usam lazy loading e ofertas de fonte de imagem em 320/640 px.
- **O cache reaproveitou os bytes de imagens e do bundle na abertura seguinte.** Na Central desktop, a transferência caiu de 7.246 para 49 KiB e 19 respostas retornaram HTTP 304 no Vite Preview. Categorias caiu de 1.491 para 15 KiB, com 20 respostas 304. O volume de revalidações HTTP depende dos cabeçalhos do servidor. URL repetida em vários elementos DOM, como o logotipo, foi contada pelos eventos de rede, sem multiplicar o peso por ocorrência visual.
- **JavaScript e CSS entram cedo em todas as páginas.** A base gerou um bundle principal de JavaScript de 1.422,73 kB minificados, 400,28 kB gzip, e CSS principal de 393,27 kB, 60,97 kB gzip. O Vite sinalizou o limite de 500 kB para o JavaScript. `src/App.tsx` importa estaticamente a maior parte das páginas; a tela de visão geral de Soph Gestão já usa importação adiada.
- **Consultas se repetem na navegação.** O cenário por cliques observou substituição do nó de `AppLayout` em cinco transições. Em Categorias → Bijuterias, ocorreram duas consultas iguais à listagem completa de fornecedores, uma consulta adicional de contagem e duas de favoritos. A implementação busca a listagem completa e filtra no cliente por categoria, embora a chave do TanStack Query inclua o slug. O hook de categorias faz outra consulta para contagem e `App.tsx` instancia o `QueryClient` sem configurar um `staleTime` global. O ensaio confirma repetição de consultas e substituição do nó do shell. A atribuição entre refetch por montagem, dependências de autenticação e revalidações exigiria um perfil adicional com dados controlados.
- **Transições por cliques.** Na sessão de laboratório, os tempos até o primeiro conteúdo-alvo foram 809 ms de Home para Central, 573 ms de Central para Importadoras, 545 ms de Importadoras para Categorias, 1.388 ms de Categorias para Bijuterias e 960 ms de Bijuterias para detalhe. São tempos observados por automação, incluindo espera de renderização e carga compartilhada. O valor mais alto coincidiu com 144 ms acumulados de layout e 479 ms de recálculo de estilo na janela de transição. A contagem de commits React por componente não foi medida. `useSupplierNameFit` contém leituras e escritas de layout dentro do ajuste de nome e é um candidato para perfil específico, sem custo individual atribuído aqui.
- **Efeitos CSS e rolagem.** Cards usam sombras, gradientes e filtros de iluminação. A amostra automatizada de rolagem de aproximadamente 900 ms em Bijuterias registrou 49 intervalos de animação, p95 de 33,4 ms e máximo de 50,1 ms. A captura da thread principal registrou 6,6 ms acumulados em `PrePaint` e 4,6 ms em `UpdateLayoutTree`. Como o teste manteve os efeitos ativos e a captura não isolou custos de pintura e rasterização de cada efeito, os dados não atribuem lentidão a sombras, filtros, `backdrop-filter`, iluminação ou animações específicas.
- **Estabilidade visual.** Na emulação mobile da base, CLS de 0,208 nas duas listagens, 0,163 na Home e 0,158 na Central indicam deslocamentos no carregamento. Categorias registrou CLS de 0,000 na mesma amostra. A localização exata da origem de cada deslocamento ficou fora deste ensaio.

## Recomendações por impacto e risco

| Prioridade | Evidência | Próximo diagnóstico ou experimento | Risco |
| --- | --- | --- | --- |
| Alta | Central com 6.684 KiB de imagens e PNGs de até 1.038 KiB no menu mobile | Testar variantes adequadas às dimensões renderizadas, mantendo matriz original e comparando visualmente nitidez, transparência e cores | Médio |
| Alta | Requisições idênticas em navegação e busca completa por slug | Perfil individual dos hooks e política de revalidação. Avaliar reaproveitamento da consulta e validar atualidade de contagens e favoritos antes de mudar o comportamento | Médio |
| Alta | Bundle JS principal com 400,28 kB gzip | Mapear contribuições por módulo e medir carregamento adiado por rota em experimento isolado | Médio |
| Média | CLS mobile e recálculo de estilos na transição | Capturar fontes do CLS e perfis de commits/layout antes de mudar reservas de espaço ou o ajuste de nomes | Baixo para medir |
| Média | Tarefas e quadros longos sem atribuição a um efeito | Repetir rolagem em dispositivo físico e com rastreamento de renderização; preservar efeitos aprovados até haver evidência específica | Baixo para medir |
| Média | Diferenças grandes entre as duas aberturas locais | Repetir no preview com instrumentação confiável de cache, depois coletar dados de campo autorizados para LCP, CLS e INP | Baixo para medir |

A execução desta etapa preservou imagens, efeitos visuais aprovados, consultas, bundles por rota e integrações fora das correções de layout e da preferência da sidebar.

## Deploy Preview e produção

O [Deploy Preview 40](https://deploy-preview-40--appempreendajacomsoph.netlify.app) abriu as sete rotas prioritárias com respostas HTTP 200 e conteúdo visível no Chromium com a mesma sessão fictícia. Essa verificação foi feita na revisão inicial `5e418c7` usando o cliente HTTPS do Playwright para manter a validação TLS no proxy do executor.

A primeira abertura da Home desktop no preview, na sessão de auditoria, registrou 2.985 ms até `load`, LCP de 4.132 ms, CLS de 0,048 e 36 requisições concluídas. A série de desempenho remota ficou incompleta quando a Central excedeu a espera pela montagem do shell. A interceptação usada para alcançar o preview desativa o cache HTTP do navegador, portanto essa amostra não foi usada para comparar cache frio e quente com o Vite local. Os cabeçalhos observados para os scripts do preview incluíam `public,max-age=0,must-revalidate`.

Métricas de campo de produção, incluindo INP, não foram coletadas. Os valores deste documento não representam a rede, os dados ou a distribuição de dispositivos de clientes reais.
