# Validação inicial — DM Sans

Branch: `codex/design-system-oficial-dm-sans`. Base imutável: PR 38 / `5de7e9f1e9fbb6c3f92f6ca6d898c27042306c46`. PR #39 em rascunho, sem merge. A base de comparação do PR é main para permitir deploy separado; a branch conserva os seis commits do PR 38 e não modifica seus arquivos de componente. Preview será vinculado no PR após confirmação do Netlify.

## Alteração de execução

Uma importação em `src/main.tsx`; uma folha `official-type-preview.css`; dois WOFF2 de DM Sans e licença. Seletores limitados a Home aprovada, Categorias de Importadoras e listagem por categoria (`importadoras-nicho`). Nenhum componente React, hook de dados, regra de autorização, menu, rota, grid ou arquivo de imagem existente é alterado. O override troca somente font-family, preservando tamanhos, pesos e demais regras.

Busca, Favoritos, o catálogo independente de Bolsas e páginas de detalhe não recebem a fonte. O shell continua com a fonte anterior porque a migração global não foi autorizada. As cores antigas são esperadas neste preview. Esta etapa não reproduz ainda a nova paleta e artes dos protótipos.

## Verificações executadas

- Build Vite de produção: aprovado (26,71s). Saída temporária fora da árvore de código; não enviada à produção.
- Detector final Impeccable nos arquivos alterados: zero achados.
- TypeScript: `tsc --noEmit -p tsconfig.app.json`, aprovado.
- Vitest: Home (27), CategorySupplierCard (3), SupplierDirectoryGrid (3): **33 testes aprovados**, três arquivos. Warnings preexistentes de fetchPriority/React Router, sem falha.
- Chromium headless: **30 cenários** — três áreas × larguras 320/360/375/390/402/430/768/1366/1440, mais sidebar expandida em 1366 para cada área. Zero erros JS capturados e zero overflow horizontal.
- DM Sans 400/800 carregada e família computada conferida nos títulos, nomes e campos amostrados. WOFF2 local, sem nova dependência de fonte remota.
- Em 1366×768, Categorias e fornecedores mantêm três colunas com sidebar aberta e recolhida. Fornecedores: duas colunas em 402 e coluna única em 320/360, como o comportamento anterior. Tablet mantém duas colunas.
- Pesquisa por Alex, favoritar e filtrar favoritos funcionaram em sessão isolada. Links de contato/perfil mantidos pelo componente e testes.
- Inspeção visual de capturas desktop/mobile realizada; nomes não apresentaram overflow horizontal medido. Alinhamento logo/nome/código e áreas de produto preservados. Mudanças naturais na quebra de linhas são esperadas ao trocar a família.

A automação interceptou integralmente autenticação e requisições de dados usando sessão fictícia e snapshot de catálogo em leitura; favoritas só mudaram em memória. Não usa credenciais pessoais nem grava Supabase. Não é teste de assinatura real ou da autenticação em produção. Zoom 200%, leitor de tela, Safari e aparelho físico não foram validados nesta rodada; essa limitação não autoriza declarar WCAG completo.

## Capturas

| Área | Mobile 402×874 | Desktop 1366×768 |
|---|---|---|
| Home | [abrir](capturas/home-402.png) | [abrir](capturas/home-1366.png) |
| Categorias | [abrir](capturas/categorias-402.png) | [abrir](capturas/categorias-1366.png) |
| Fornecedores | [abrir](capturas/fornecedores-cards-402.png) | [abrir](capturas/fornecedores-cards-1366.png) |

Capturas longas mantêm o menu fixo na posição real da primeira viewport. Evidência estruturada: `validation-evidence.json`. Reversão imediata: remover uma importação de CSS; não há migração de dados.
