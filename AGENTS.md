# AGENTS.md — EmpreendaJá com Soph

## Regras de trabalho

- Consulte o [README.md](README.md), o [DESIGN.md](DESIGN.md) e a documentação da área antes de implementar. Preserve o trabalho anterior e verifique a branch e as alterações locais antes de trocar de branch.
- Baseie decisões em evidências. Diferencie fatos confirmados de hipóteses e registre quais verificações foram executadas. Nunca invente resultados, métricas, testes ou funcionalidades.
- Use as Skills pertinentes que estiverem disponíveis e confirme seu uso. O [histórico das Skills](docs/design-system/SKILLS.md) registra o uso anterior no projeto.
- Faça ajustes de baixo risco quando autorizados. Consulte a responsável antes de alterações estruturais ou com alto risco de regressão.

## Identidade visual

- O [DESIGN.md](DESIGN.md) é a referência oficial. Preserve DM Sans, a logomarca original, as imagens aprovadas e o degradê framboesa → champagne → marfim nos destaques previstos.
- Preserve os degradês acetinados, a iluminação superior e inferior dos cards, os reflexos champagne e as sombras de contato.
- Mantenha o layout dos cards de fornecedores e o tamanho dos produtos. Peça autorização antes de reduzir os produtos e gere imagens somente mediante solicitação.
- Em Categorias e Fornecedores, mantenha três colunas no desktop e duas no mobile, respeitando as exceções aprovadas e as regras para notebooks. Consulte a [validação das grades](docs/design-system/DESKTOP_GRIDS.md) e a [documentação da etapa 2](docs/design-system/STAGE2.md).
- Preserve o verde oficial do WhatsApp e o degradê oficial do Instagram. Limite as alterações visuais ao escopo solicitado.

## Segurança

- Exija autorização explícita antes de modificar Supabase, banco de dados, RLS, autenticação, assinaturas, permissões, Edge Functions, integrações Kiwify ou Brevo, dados dos fornecedores, regras comerciais, variáveis de ambiente ou credenciais.

## Controle de qualidade

- Valide as telas afetadas em desktop e mobile e confira a sidebar aberta e recolhida. Inclua desktop de 1366 × 768 com zoom de 100% e as larguras móveis aplicáveis.
- Execute build, checagem TypeScript, lint e testes aplicáveis. Registre os comandos, os resultados observados e as verificações que ficaram pendentes.
- Investigue e meça a causa de problemas de desempenho antes de propor otimizações. Preserve os efeitos visuais aprovados e consulte a responsável antes de remover qualquer efeito.

## Publicação

- Trabalhe em branch separada da `main` e use o Deploy Preview para validar a revisão correspondente.
- Faça merge ou publique em produção somente com autorização explícita. Preserve os SHAs e as referências de deploy necessários para recuperação e rollback.
