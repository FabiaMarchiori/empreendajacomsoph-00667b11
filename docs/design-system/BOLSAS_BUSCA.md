# Busca exclusiva de Bolsas, Mochilas e Malas

A busca em `/fornecedores/bolsas-mochilas-malas/busca` e a listagem aberta pelo botão **Ver Todos os Fornecedores**, em `/fornecedores/bolsas-mochilas-malas/lista`, reutilizam a apresentação da categoria `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas` publicada no PR #40. A Hero, a estrutura dos cards, os gradientes, as bordas, as dimensões e os arquivos de arte vêm dos mesmos componentes. O texto da Hero identifica a busca e o botão retorna ao hub exclusivo. Os perfis permanecem no caminho do nicho.

| Largura | Ver Todos os Fornecedores | Busca exclusiva | Categoria completa |
| --- | --- | --- | --- |
| Desktop 1366 × 768 | [Lista](bolsas-busca/lista-1366.jpg) | [Busca](bolsas-busca/exclusivo-1366.jpg) | [Categoria](bolsas-busca/completo-1366.jpg) |
| Desktop 1366 × 768, sidebar recolhida | [Lista](bolsas-busca/lista-1366-recolhida.jpg) | [Busca](bolsas-busca/exclusivo-1366-recolhida.jpg) | [Categoria](bolsas-busca/completo-1366-recolhida.jpg) |
| Mobile 402 × 844 | [Lista](bolsas-busca/lista-402.jpg) | [Busca](bolsas-busca/exclusivo-402.jpg) | [Categoria](bolsas-busca/completo-402.jpg) |

O Chromium comparou 12 fornecedores fictícios com IDs do mapa aprovado e as mesmas imagens por ID, também depois de filtrar a busca. A medição confirmou a mesma Hero, fonte, grade e dimensões de cards, logos e imagens, com diferença máxima tolerada de 0,03 px para arredondamento de colunas. As capturas usam dados simulados. O resultado exclusivo mantém a deduplicação existente e a mesma busca por nome ou código. O campo da listagem filtra já no primeiro caractere. A rota dedicada mantém o mínimo de duas letras para nomes e aceita códigos desde o primeiro dígito. Um favorito continua visível quando pertence a um ID associado.

A grade foi verificada com três colunas a 1366 px (sidebar nos dois estados) e 1008 px e com duas a 375, 390, 402 e 430 px. A 320 e 360 px, ambas as páginas usam a exceção de uma coluna da categoria publicada. Nenhum cenário medido apresentou rolagem horizontal.

A sessão fictícia com plano `starter_bolsas` consultou somente a categoria autorizada e encontrou favoritos, contatos, perfil e retorno ao hub. A tentativa de abrir a categoria do Ecossistema foi bloqueada. Sessões sem assinatura, com outro produto e com Ecossistema seguiram os bloqueios ou o encaminhamento existentes, sem consultar o catálogo exclusivo. Nenhuma chamada a dados reais foi feita.

Build, TypeScript para aplicação e configuração, lint dos arquivos alterados e os 81 testes de fornecedores passaram. Na primeira revisão do PR, a suíte completa registrou 271 aprovados, 9 ignorados e as duas falhas jurídicas já observadas na base.
