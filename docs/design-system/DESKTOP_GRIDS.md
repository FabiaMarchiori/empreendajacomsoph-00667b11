# Grades desktop — Preview 39

## Correção
A regra anterior exigia viewport CSS de 1024px e deixava notebooks com largura útil menor com duas colunas. A regra agora inclui notebooks a partir de 900px com mouse/trackpad, mantendo as regras de dispositivos móveis.

Categorias, Central e listagens compartilham o critério de três colunas, com sidebar aberta ou recolhida. A Hero de Categorias preenche toda a largura do cabeçalho, mantendo texto à esquerda e produtos à direita.

Cards de Categorias: 200px; Central: 118px; fornecedores: 160px, com 184px nos contêineres estreitos que precisam acomodar as ações em duas linhas. As imagens originais, logos, conteúdos, iluminação e funcionalidades foram preservados. A Central possui dois registros disponíveis reais; sua grade tem três colunas, sem inventar um terceiro registro.

As cores e os botões usam a distribuição desktop também na faixa de 900–1023px. O hub de importadoras e a Home não receberam alterações.

## Validação
- 39 cenários: três páginas, larguras mobile 320/402/430px e desktop 900/960/1000/1024/1366px, com sidebar aberta e recolhida.
- Todas as grades desktop resultaram em três colunas.
- Métricas do mobile idênticas ao baseline nas três larguras; capturas de 402px idênticas pixel a pixel nas três páginas.
- 15 testes existentes passaram (identidade, card compartilhado e Central).
- Capturas em `desktop-grids/`, com dados de avaliação e catálogo somente leitura. Nenhuma escrita no Supabase.

Nenhum merge ou deploy de produção autorizado ou realizado nesta correção.
