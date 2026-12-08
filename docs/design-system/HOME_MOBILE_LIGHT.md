# Home PR 39 — alternância mobile e iluminação mais visível

Esta etapa substitui a regra anterior de igualdade cromática entre desktop e mobile, a pedido da usuária. A ordem das ferramentas não muda. Cada ferramenta mantém `data-tool-tone` no desktop e recebe `data-mobile-tool-tone` no mobile, sem dependência de nth-child.

| Linha | Esquerda | Direita |
|---|---|---|
| 1 | Central — marinho | CNPJ/MEI — framboesa |
| 2 | Identidade visual — champagne | Registrar marca — marinho |
| 3 | Domínio/site — framboesa | Marketplaces — champagne |
| 4 | Soph Gestão — marinho | Precificação — amora |
| 5 | Soph IA — marinho, largura total | |

Quatro ferramentas mudam efetivamente de tom apenas no mobile. Desktop mantém a distribuição anterior. Textos e setas acompanham o material, incluindo texto marinho sobre champagne.

## Iluminação

A iluminação já existia no mobile, mas sua intensidade foi aumentada: reflexo superior mais amplo, brilho champagne mais largo na borda inferior, sombras internas reforçadas e transição acetinada. O material permanece restrito à paleta oficial. A luz sob o produto foi reposicionada no mobile para não clarear os títulos, com transição escura suave na zona de leitura. Não foram alteradas as dimensões dos cards ou imagens.

## Verificação

- TypeScript e build aprovados; 33 testes Home/banner aprovados.
- Comparação com a versão anterior: Hero, navegação, ordem, imagens e retângulos dos nove cards/imagens iguais em 1366px e 402px.
- Variantes desktop preservadas; fundos e cores computados no mobile conferidos contra a nova sequência.
- Contraste desktop: 30 regiões aprovadas. Mobile: todos os nove títulos dos cards aprovados. A varredura também identifica um link preexistente do rodapé com 4,11:1; rodapé não alterado nesta etapa.
- Nenhuma alteração de páginas internas, Supabase, autenticação ou permissões.

[Desktop](home-mobile-light/desktop.png) · [Mobile 402px](home-mobile-light/mobile-402.png)

Somente Preview 39. Sem merge ou publicação em produção.
