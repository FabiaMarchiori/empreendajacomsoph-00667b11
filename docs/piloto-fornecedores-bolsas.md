# Piloto de cards — Bolsas, Mochilas e Malas

Base estável: main `1005f115dcd816e0fc4562e894631748ad5012d6`.
Rota habilitada: `/fornecedores/importadoras-25/categoria/bolsas-mochilas-e-malas`.
O módulo separado de Bolsas, outras categorias, Home, banners e navegação global permanecem intactos. PR #34 não foi alterado.

## Implementação

Card reutilizável com seis gradientes e seis produtos fornecidos, distribuição por IDs do catálogo completo antes dos filtros, logo original/fallback, nome e código completos, contatos disponíveis e favorito persistido pelo hook existente. Imagens identificadas como ilustrativas, transparentes, contain/lazy, WebP lossless em duas resoluções. O cadastro não contém descrição comercial; nenhuma foi inventada.

Busca por nome/código, favoritos/novos restritos à categoria, ordenação por nome/data e contagem dinâmica. O selo expira em 30 dias mesmo com a página aberta. Nenhum registro, consulta existente, permissão ou integração foi alterado.

## Validação

- Build, TypeScript e lint dos arquivos alterados: aprovados.
- Oito novos testes unitários: aprovados (isolamento, distribuição estável, contatos ausentes/seguros, navegação, favorito e atualização do logo e expiração automática).
- Suíte existente: 183 aprovados, nove ignorados, duas falhas preexistentes em `src/legal/legal.test.tsx`, relacionadas ao conteúdo/data dos documentos jurídicos. Arquivos jurídicos idênticos à main e não alterados.
- Navegador: 320/360/390/430/768/1024/1366/1440, três colunas em 1366 com sidebar aberta/recolhida, sem overflow horizontal. Busca por código, favorito/recarregamento, filtros, ordenação, links e abertura do perfil; categoria não piloto e expiração sem remoção de fornecedores.
- Todos os testes de navegador usam dados fictícios isolados e interceptam Supabase; não escrevem registros reais. Capturas mostram essas fixtures para não expor assinantes.

Reprodução: `node scripts/verify-pilot-suppliers.mjs` com Vite em localhost:3002; `NEWS_PREVIEW_URL` permite avaliar o mesmo commit no Deploy Preview. `NEWS_ARTIFACTS` define a pasta das capturas.

## Limitações

A distribuição dos produtos não indica especialidade ou estoque das lojas. Não há descrição/especialidade comercial confirmada no esquema atual. A ordenação não inventa relevância. Não foram executadas gravações reais de favoritos em contas de produção. A expansão para outras categorias depende de aprovação visual.
