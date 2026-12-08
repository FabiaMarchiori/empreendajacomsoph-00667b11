# Auditoria Impeccable — interface existente e validação DM Sans

Data: 08/12/2026. Base: PR 38, commit `5de7e9f1e9fbb6c3f92f6ca6d898c27042306c46`. Escopo: Home, Categorias e listagem premium de fornecedores; amostra de Bolsas, Mochilas e Malas. As imagens anexadas de Home/Categorias são autoridade artística para o futuro, não evidência de que a paleta já esteja implementada.

## Integridade da implementação

**Aprovada com ressalvas para esta etapa limitada.** A composição é específica do produto: ilustrações 3D, ações e dados reais do catálogo, logos originais, legenda de produto ilustrativo e controles de contato. Não há justificativa para substituir a estrutura ou criar novos menus. A distância da nova identidade reside nas fontes e cores antigas, em artes com luz ciano incorporada e na ausência de um contrato de tokens compartilhado.

## Quadro técnico

| Dimensão Impeccable | Nota /4 | Evidência principal |
|---|---:|---|
| Acessibilidade | 3 | Um h1 por área, imagens com alt, controles nomeados; fonte pequena e foco/contraste completos ainda exigem auditoria ampliada |
| Performance | 2 | WebP e lazy loading existentes; bundle inicial ~1,48 MB, ~415 KB gzip; Hero ~1,47 MB |
| Theming | 1 | Tokens globais coexistem com dezenas de cores locais e fontes por componente |
| Responsividade | 3 | 30 cenários sem overflow horizontal; grades preservadas; aparelho físico/leitor de tela não testados |
| Integridade | 3 | Funções e imagens preservadas; múltiplas camadas CSS tornam alterações globais arriscadas |
| **Total** | **12/20** | **Aceitável; trabalho de consolidação necessário antes da aplicação global** |

Não é certificação WCAG. Nenhum bloqueio funcional P0 ou defeito crítico P1 foi confirmado no escopo. Foram registradas seis pendências P2 e uma P3. A nota expressa o sistema existente em transição; não propõe refazer páginas aprovadas.

## Achados priorizados

### P2 — Fontes e hierarquia fragmentadas

Local: `src/index.css:70,101`, `src/styles/premium-typography.css`, `src/components/home/home-approved.css:42`, `src/pages/importadoras/importadoras-categorias.css:77`.

Inter, Space Grotesk e Plus Jakarta Sans se sobrepõem. Os pesos 400–800 distinguem títulos/corpo, mas a mesma função tipográfica muda de família conforme a área. A validação desta branch usa DM Sans nas três áreas, preservando tamanhos, pesos e alinhamentos existentes. O shell e outras páginas permanecem antigos por escopo. Recomendar `$impeccable typeset` para a futura migração autorizada.

### P2 — Cores locais e múltiplas camadas CSS

Local: `src/index.css:21`, `src/main.tsx:4-7`, `src/components/home/home-approved.css:50`, `src/pages/importadoras/importadoras-categorias.css`.

Ciano, azul, verde e violeta ainda pertencem à implementação atual. Uma troca de `--primary` não reproduzirá o protótipo porque os cards e a iluminação usam literais locais. DESIGN.md e tokens.json estabelecem a direção aprovada, mas deliberadamente não são importados globalmente. Recomendar `$impeccable extract`/`colorize` somente após aprovação da aplicação.

### P2 — Artes com iluminação incompatível incorporada

Local: Home `hero.webp`, `footer.webp`, `growth.webp`, `sophShortcut.webp` e `soph.webp`; Categorias `categorias-hero.webp`.

A Hero/rodapé têm raios ciano nos pixels; Soph e crescimento também carregam acentos turquesa. CSS não recolore esses elementos com fidelidade sem afetar os produtos. Há diferença entre trocar a superfície e trocar a arte. Não usar filtros de matiz. Inventário detalhado em IMAGENS.md; preservar os arquivos até receber substitutos oficiais.

### P2 — Metadados muito pequenos no mobile

Local: `src/components/suppliers/supplier-mobile-pair-test.css:29,47`, `src/components/suppliers/useSupplierNameFit.ts`.

A legenda de produto tem 9px; o código, 10,5px. O ajuste individual de nomes pode reduzir ainda mais nomes extensos. Não há mínimo universal de fonte na WCAG; este é um risco de conforto de leitura, não uma violação AA automaticamente demonstrada. A DM Sans não altera esses tamanhos. Verificar nomes extensos e escala de texto em aparelho real antes de aprovar a etapa global. Recomendar `$impeccable typeset`/`adapt`.

### P2 — Alvos de toque abaixo da meta de 44px

Local: contatos nos cards premium e botão de retorno em Categorias mobile.

Na amostra de 402px, Home não tem alvos abaixo de 44px; Categorias tem um; a listagem contém 292 alvos abaixo da meta em pelo menos um eixo. Nenhum alvo medido abaixo de 24px. São resultados de caixas CSS, incluindo contatos desabilitados; não significam 292 violações WCAG. Verificar espaçamento/exceções de SC 2.5.8 e conforto de toque antes de ampliar ou redistribuir qualquer controle. Dimensões atuais preservadas. Recomendar `$impeccable adapt`.

### P2 — Custo inicial de carregamento

Local: bundle principal gerado e Home Hero. Build: ~1,48 MB JS / 415 KB gzip; Hero de Home ~1,47 MB. Existem módulos e imagens de diversas áreas importados no aplicativo. WebP e loading lazy já ajudam, mas não removem o custo de JS compartilhado. Não medir performance por tamanho sozinho: LCP/INP/CLS em rede móvel e aparelho físico não foram medidos. Uma futura otimização pode dividir rotas sem alterar o design; fora desta etapa. Recomendar `$impeccable optimize`.

### P3 — Brilho e superfície variam por folha de estilo

Local: `home-approved.css`, `importadoras-categorias.css`, `supplier-studio-finish.css`, `premium-vibrant.css`.

Os produtos mantêm volume e superfície luminosa; as cores e intensidades variam. Reutilizar iluminação champagne e borda acetinada na futura implementação, comparando com Categorias. Não suavizar o acabamento aprovado automaticamente. Recomendar `$impeccable polish` como última etapa autorizada.

## Contraste da identidade aprovada

Cálculo WCAG por cores sólidas, sem contar halo/sombra como aumento de contraste:

| Par | Contraste | Uso |
|---|---:|---|
| Off-white / amora | 7,35:1 | Texto normal aprovado |
| Marinho profundo / rosa framboesa | 5,40:1 | Botão rosa com texto escuro |
| Marinho profundo / champagne | 8,37:1 | Botão champagne com texto escuro |
| Off-white / rosa framboesa | 3,22:1 | Somente texto grande; não texto comum |
| Off-white / champagne | 2,07:1 | Reprovado inclusive para texto grande |

Nos degradês, é necessário medir a região real sob o texto na futura aplicação. Não alterar a paleta aprovada para resolver isso: usar o par semântico apropriado ou reservar fundo escuro. Essas são restrições técnicas futuras; nenhum botão foi recolorido agora.

## Detector e falsos positivos

Impeccable detect tipo, antes da documentação: zero achados nos arquivos amostrados. Scan amplo depois de DESIGN.md: 231 avisos (137 cores, 72 tamanhos, 16 raios, três famílias fora da referência e três famílias de uso frequente). São majoritariamente o sistema antigo comparado ao contrato futuro: não 231 regressões. Alertas de família genérica não autorizam substituir DM Sans, escolhida explicitamente. Literais de branco/preto, cores semânticas ou sombras podem ser legítimos. Nenhum hook ou detector automático ativado.

## Pontos positivos e sequência recomendada

- Um título principal por área; alt presente nas imagens amostradas; contatos têm nomes acessíveis.
- Grades mantidas com sidebar aberta/recolhida em 1366px; nenhum overflow horizontal nos 30 casos.
- Pesquisa e favoritos funcionaram na sessão de teste isolada; caminhos de contato e perfil permanecem.
- Regras de nomes completos, imagens determinísticas, transparência e contagem dinâmica permanecem no código.

Próxima sequência, **apenas após aprovação**: obter as artes necessárias → mapear tokens por componente → aplicar pares seguros de contraste → conferir celular real e acessibilidade → `$impeccable polish` → repetir auditoria. Não aplicar automaticamente estas recomendações nesta branch.
