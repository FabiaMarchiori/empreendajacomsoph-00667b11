# Skills utilizadas e precedência

Impeccable 4.13.1: `context`, referências audit/document/typeset/craft-floor e detector mecânico. Nenhum hook automático habilitado. UI/UX Pro Max 2.15.0: Design System Generator `premium commerce dashboard`, pesquisa de tipografia `DM Sans`, orientações `contrast typography`.

O Generator sugeriu uma combinação genérica de luxo que não corresponde à identidade aprovada. A sugestão de paleta/fonte foi descartada; não é proposta nova. A base de tipografia identifica DM Sans como Premium Sans, adequada a interfaces premium, modernas e equilibradas. As orientações de contraste e consistência fundamentam a auditoria.

As referências de Impeccable de documento normalmente extraem o sistema existente. Aqui o pedido explícito é documentar a identidade aprovada que ainda não foi aplicada: DESIGN.md distingue as duas situações. Não foram solicitadas novas decisões qualitativas porque nomes, cores, fonte, direção, referência visual e restrições já foram fornecidos pela usuária. Regras genéricas contra degradês/3D não substituem a direção aprovada. Nenhum telemetria, hook, reparo de setup ou redesenho foi habilitado.

## Reinstalação no Codex Business

Validação de 9 de dezembro de 2026 na branch `codex/refinamento-final-layout-performance`. A instalação é local ao checkout, em `.agents/skills/` na raiz do repositório. O `DESIGN.md` continua sendo a referência de identidade visual.

### Impeccable 4.13.1

- Use a [release oficial `skill-v4.13.1`](https://github.com/pbakaus/impeccable/releases/tag/skill-v4.13.1) e seus artefatos `universal.zip` e `universal.zip.sig.json`.
- O ZIP foi verificado pelo SHA-256 da release e pela assinatura Ed25519 com a chave `release-2026-09` do [chaveiro da versão](https://github.com/pbakaus/impeccable/blob/skill-v4.13.1/scripts/bundle-signing-keys.json), conforme o [verificador oficial](https://github.com/pbakaus/impeccable/blob/skill-v4.13.1/crates/skills/src/bundle_signature.rs). O SHA-256 do ZIP é `bc25e25440e2a11d6e86558a6d822f99a8e3a6a481fa6a75ddcb1f81b2b43375`.
- Extraia somente `.agents/skills/impeccable/` para o checkout. O launcher usa o motor `0.1.35` fixado em `scripts/VERSION`. Baixe o binário da arquitetura correspondente na [release `engine-v0.1.35`](https://github.com/pbakaus/impeccable/releases/tag/engine-v0.1.35) e compare seu SHA-256 com `scripts/engine-checksums.txt` do ZIP verificado antes de executá-lo. No executor Linux x64, o binário foi instalado em `.agents/skills/impeccable/scripts/bin/linux-x64/impeccable`.
- O comando `--version` retornou `4.13.1`, `engine-probe` retornou `impeccable-engine 0.1.35` e `context` leu o `DESIGN.md` do projeto com telemetria e checagem de atualização desativadas nessa execução.

### UI/UX Pro Max 2.15.0

- Use a [release oficial `v2.15.0`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/releases/tag/v2.15.0) e [pacote `ui-ux-pro-max-cli@2.15.0`](https://www.npmjs.com/package/ui-ux-pro-max-cli/v/2.15.0). O `gitHead` registrado no npm coincide com o commit da tag, `a38d04c3d5c298c851dbe5e6ee1965ee3de42cb5`.
- O tarball foi conferido pelo SHA-512 e pela assinatura ECDSA com a [chave pública oficial do registro npm](https://registry.npmjs.org/-/npm/v1/keys). O valor de integridade SRI é `sha512-D0J/C40xrzzi5si6ZLtRGbEE5v3QjL7d4wJNnasmP3yfDSrGiuqVCdwQiqCNnIkbqOuVoA/uonR2o1WKXh3urw==`.
- Extraia o tarball verificado em uma área temporária fora do checkout. Em um diretório de preparação separado, execute `node /caminho/do/pacote-verificado/dist/index.js init --ai codex --offline`. Copie somente o diretório gerado `.agents/skills/ui-ux-pro-max/` para o checkout. O instalador também gera Skills auxiliares, que ficaram na área de preparação.
- O CLI verificado retornou `2.15.0`. O comando `python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "DM Sans" --domain google-fonts --max-results 1` encontrou a fonte no catálogo incluído.

### Reconhecimento e recuperação

- Uma nova instância do Codex CLI consultou `skills/list` com revarredura da raiz do projeto. As entradas `impeccable` e `ui-ux-pro-max` apareceram habilitadas no escopo do repositório, com seus respectivos arquivos `SKILL.md` acessíveis. A validação usou estado temporário fora do checkout porque o diretório padrão do Codex é somente leitura neste executor.
- Em uma nova sessão no mesmo checkout, abra o projeto pela raiz e confira as duas entradas em `/skills`. Em outro executor ou clone limpo, repita a instalação local com as versões e verificações acima. Os arquivos da instalação atual estão no checkout local e não foram versionados nem enviados ao remoto.
- Mantenha os hooks automáticos desativados. Copie apenas os diretórios das duas Skills e deixe de fora os manifestos de hooks dos instaladores. As dependências e os lockfiles do aplicativo foram preservados.
