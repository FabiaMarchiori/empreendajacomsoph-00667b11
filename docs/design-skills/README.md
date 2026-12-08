# Skills de design — instalação isolada

Branch: `codex/design-skills-setup`. Instalação no escopo do projeto, em `.agents/skills/`, sem hooks, instalação global, alteração do aplicativo, merge ou publicação. **Nenhum redesign está autorizado por esta instalação.** Usar os comandos de design apenas após aprovação da usuária para a tarefa específica, preservando o protótipo e o escopo aprovados.

## Versões e origem oficial

| Pacote | Versão fixada | Revisão oficial | Licença |
|---|---|---|---|
| Impeccable | 4.13.1, motor 0.1.35 | `skill-v4.13.1`, `1fa36c1d1b478d7bb3bc8ec51c9a5e94ce2e7b61` | Apache-2.0 + NOTICE |
| UI/UX Pro Max | 2.15.0 | `v2.15.0`, `a38d04c3d5c298c851dbe5e6ee1965ee3de42cb5` | MIT |

Foram escolhidas versões estáveis, não o código em desenvolvimento da main dos fornecedores. O motor do Impeccable acompanha a versão fixada pela skill; não foi substituído automaticamente pelo motor mais recente.

Fontes consultadas/revisadas:

- [Impeccable: instalação oficial e cópia manual para Codex](https://github.com/pbakaus/impeccable/blob/skill-v4.13.1/README.md#installation).
- [Distribuição oficial do Impeccable para Codex](https://github.com/pbakaus/impeccable/tree/skill-v4.13.1/.agents/skills/impeccable).
- [UI/UX Pro Max: instalação oficial](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/v2.15.0/README.md#installation).
- [Gerador oficial e template Codex](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/v2.15.0/cli/src/utils/template.ts), em conjunto com `src/ui-ux-pro-max/templates/platforms/codex.json`.

`versions.lock.json` registra versão, commit, método e SHA-256 de todos os recursos instalados. Licenças acompanham os pacotes. Atualizações devem ser revisadas e fixadas novamente; não existe atualizador automático.

## Método utilizado

**Impeccable:** cópia manual documentada da distribuição `.agents/skills/impeccable`, com referências, dados, launchers e checksums. Não foi executado o instalador que registra hooks/subagentes. O launcher POSIX oficial permanece intacto em `scripts/impeccable.upstream`. Um adaptador mínimo `scripts/impeccable` direciona o cache para `.impeccable/runtime` e desativa telemetria por padrão. `.impeccable/config.json` também fixa `telemetry: false` para o projeto. O primeiro uso baixa apenas o motor oficial fixado e verifica o SHA-256 do manifesto upstream; o cache de 26 MB fica ignorado pelo Git.

**UI/UX Pro Max:** executada apenas a função de geração para Codex do instalador oficial 2.5.0 presente no release 2.15.0, após revisão. O gerador foi compilado temporariamente com esbuild já disponível, sem instalar dependências do aplicativo. Dados, scripts e referências são cópias reais, sem symlinks. Os seis pacotes irmãos opcionais que esse gerador também oferece não foram mantidos: não são dependências do core solicitado e alguns pressupõem Claude, outros agentes ou ferramentas de geração externas. Permanecem exatamente as duas entradas solicitadas.

## Recursos disponíveis

**Impeccable:** shape, critique, audit, polish, distill, harden, adapt, animate, colorize, typeset, extract, document, clarify e outros playbooks incluídos; referências de acessibilidade, tipografia, layout, movimento, responsividade e interfaces nativas; detector de antipadrões e catálogo de regras. A cópia manual não registra os subagentes nativos nem hooks. Recursos que exigem navegador, autenticação ou planos comerciais continuam sujeitos aos requisitos oficiais; não foram ativados nem usados nesta tarefa.

**UI/UX Pro Max:** busca local por produto, estilo, cor, tipografia, UX, ícones, movimento, gráficos e stacks. O release anuncia 79 estilos pesquisáveis (50 ativos), 192 paletas/perfis, 74 pares tipográficos, 119 diretrizes UX, 105 ícones, 17 presets GSAP, 25 tipos de gráfico e 22 stacks, incluindo React, Tailwind e shadcn. As buscas básicas usam Python 3 e biblioteca padrão, sem serviço remoto ou API key. Os modos `--persist` e `--output-dir` podem gerar arquivos e não foram usados no aplicativo.

## Uso no Codex

Abra este checkout/branch como projeto e inicie uma nova sessão. Confira `/skills` ou use `$` para selecionar `impeccable` e `ui-ux-pro-max`. A lista de skills de uma conversa já iniciada pode não recarregar automaticamente. Esta instalação não é um plugin global do ChatGPT.

Exemplos **para tarefas futuras autorizadas**, escritos no chat do Codex:

```text
$impeccable audit [rota ou componente autorizado], somente relatório.
$impeccable polish [alvo autorizado], preservando o protótipo aprovado.
$ui-ux-pro-max Revise a acessibilidade de [alvo autorizado], sem alterar arquivos.
```

Verificações manuais que não alteram o aplicativo, a partir da raiz do projeto:

```bash
python3 docs/design-skills/verify-installation.py
.agents/skills/impeccable/scripts/impeccable engine-probe
.agents/skills/impeccable/scripts/impeccable help
.agents/skills/impeccable/scripts/impeccable telemetry status
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "focus contrast mobile" --domain ux --json
python3 .agents/skills/ui-ux-pro-max/scripts/search.py "responsive keyboard navigation" --stack react --json
```

Não executar `init`, `document`, `world`, `--persist` ou comandos de implementação para preparar automaticamente um redesign. Esses comandos podem escrever contexto, recomendações ou arquivos e exigem uma tarefa autorizada. Não rodar `npx impeccable install/update` sem revisar: ele pode oferecer e registrar automações que esta instalação deliberadamente não possui.

## Hooks: revisão e efeitos

Nenhum `.codex/hooks.json`, hook Git, hook do aplicativo ou configuração de plugin foi criado. A distribuição revisada do Impeccable oferece `PostToolUse` para `Edit|Write|apply_patch` (limite de 5 s) e `Stop` (30 s): invocaria o motor depois das edições e ao encerrar a resposta, examinando arquivos de UI e retornando achados. O primeiro disparo também poderia baixar o motor e escrever cache; a documentação alerta que hooks podem executar fora das aprovações do modelo. **Não habilitados.** Uma eventual ativação deve apresentar/revisar novamente os comandos e efeitos e obter aprovação. UI/UX Pro Max não necessita desses hooks para a busca local.

## Validação e limitações do ambiente

- Dois `SKILL.md` com YAML/nome/descrição válidos; nomes únicos e referências locais verificadas; 144 recursos registrados por hash.
- Motor Linux x64 responde `impeccable-engine 0.1.35`; ajuda, catálogo JSON de regras e estado de telemetria conferidos. Uso padrão do adaptador funciona sem gravar no home global.
- Buscas UX e React retornam resultados JSON válidos. **130 testes de runtime passaram** no pacote instalado. Dois módulos de teste de desenvolvimento (`test_catalog_refresh` e `test_relevance_evaluator`) dependem da árvore completa do repositório fornecedor e não se aplicam à distribuição instalada; não foram alterados para forçar aprovação.
- A confirmação da **listagem dinâmica pelo Codex CLI ficou limitada**: este ambiente monta `~/.codex` como somente leitura, e o CLI 0.172.0-alpha.2 tenta criar `installation_id` antes de iniciar a consulta de skills. As tentativas de descoberta terminaram nesse bloqueio, sem modificar o home. Não se afirma que o catálogo desta conversa tenha sido recarregado; ao abrir o projeto numa nova sessão, conferir `/skills`. A estrutura compatível e os executores foram validados independentemente.
- Não foram solicitadas permissões globais, instalados plugins globais, alterado `CODEX_HOME` ou habilitada telemetria. Windows/macOS não foram executados; para manter o cache local com o launcher `.cmd`, configurar `IMPECCABLE_HOME` apontando para `.impeccable/runtime` desse checkout.
- Não foi necessário build do aplicativo: nenhum arquivo de aplicação ou dependência foi modificado. Supabase, Netlify, main, PR #37 e PR #38 permanecem fora do escopo e sem alterações nesta tarefa.
