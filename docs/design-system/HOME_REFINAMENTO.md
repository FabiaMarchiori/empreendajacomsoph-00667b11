# Refinamento visual da Home — Preview 39

Branch `codex/design-system-oficial-dm-sans`, PR #39. Apenas refinamento da identidade aprovada; nenhuma nova paleta, fonte ou arte gerada. Impeccable e UI/UX Pro Max utilizados para proporção, enquadramento, contraste, reflow e consistência com DESIGN.md.

## Alterações

- Cards desktop com altura base **156px** em 1366px, com sidebar aberta ou recolhida (antes, aproximadamente 174px). Altura pode crescer quando o espaço disponível exigir mais linhas; texto nunca é escondido para forçar a medida.
- Nove imagens reenquadradas a partir dos PNGs enviados, com margem de segurança e preservação das sombras visíveis. A dimensão foi calibrada individualmente: objetos horizontais aproveitam mais a largura; objetos verticais respeitam a altura útil sem cortar o produto. Não foi aplicado um `scale(1.5)` genérico que cortaria os objetos altos.
- Imagens e conteúdo alinhados verticalmente. Área reservada para a seta evita sobreposição com a última linha das descrições.
- Degradês champagne reforçados, com reflexo acetinado e área de leitura em marinho. Iluminação champagne mais evidente na base; card Registrar sua Marca em amora.
- Iluminação do banner e degradês dos círculos refinados, sem alterar conteúdo, contadores ou destinos.
- Logomarca horizontal e símbolo S oficiais aplicados nos lugares existentes da Home. Letras escuras preservadas sem filtros sobre base champagne para contraste.
- Botões Último acesso, Favoritos, Histórico e Suporte com bordas, reflexos, foco e sombras coerentes, mantendo suas ações.
- Mobile: produtos maiores, duas colunas, títulos sem descrições e Soph IA em largura total. Indicadores de acesso existentes preservados. Menu inferior com os ícones lineares da sidebar e a paleta oficial; cinco destinos e o menu Mais continuam iguais.

A Hero aprovada permanece intacta: arquivo, enquadramento, textos, fontes e dimensões preservados. A captura da região da Hero em 1366px foi comparada com a versão anterior, sem diferença de pixels após manter o limite do efeito do banner.

## Validação

- Build Vite de produção e TypeScript aprovados; **33 testes aprovados**, incluindo a restauração dos ícones internos ao sair da Home, preservando destinos e menu Mais.
- Matriz base de 28 cenários: dez da Home e 18 de controle em Categorias/listagem. Zero overflow horizontal e erros JS. Sem marcador da nova identidade nas páginas de controle.
- Oito verificações adicionais de limites de texto, em 768, 1024, 1366 e 1440px, com sidebar aberta e recolhida. Títulos e descrições ficam dentro dos cards; sem palavra truncada por largura. Três colunas no desktop preservadas.
- Em containers estreitos, o componente mantém a linha interna correta e permite altura de conteúdo; evita a regressão de texto empurrado para uma segunda linha fora do card no tablet com sidebar aberta.
- Contornos visíveis dos produtos dentro dos 27 enquadramentos medidos nas três capturas finais. Margens e evidências em `home-refinement/product-bounds.json`. Recortes mantêm todos os pixels com alpha ≥8 e uma margem adicional; franjas quase transparentes não são tratadas como corpo do produto.
- Trinta regiões de texto amostradas no desktop passaram no contraste, inclusive títulos e descrições dos champagne. Isso não representa certificação integral WCAG nem teste em aparelho físico.
- Detector Impeccable: 13 avisos revisados — cores legadas preservadas nas variantes internas, sombras neutras existentes, a moldura específica da marca e tamanhos responsivos necessários para evitar cortes. Não são 13 novos erros de contraste ou regressões.
- Revisão independente de escopo e limites concluída. Nenhuma mudança na Hero, páginas internas ou regras de acesso.

## Capturas e comparação

- [Desktop — sidebar recolhida](home-refinement/desktop-closed.jpg)
- [Desktop — sidebar aberta](home-refinement/desktop-open.jpg)
- [Mobile — 402px, captura longa](home-refinement/mobile-402.jpg)
- [Mobile — viewport 402×874](home-refinement/mobile-402-viewport.jpg)
- [Protótipo e implementação lado a lado](home-refinement/comparacao-desktop.jpg)
- [Mobile — antes e depois](home-refinement/comparacao-mobile.jpg)

Na captura longa mobile, o menu fixo aparece no final da imagem. A largura de 402px e a geometria do conteúdo foram mantidas; a posição fixa foi conferida separadamente na viewport 402×874. Não há um protótipo mobile específico no pacote; a comparação mobile usa a primeira identidade da Home aprovada, preservando a estrutura do PR 38.

## Preservação

Rotas, dados dinâmicos, permissões, assinatura, autenticação, Supabase e integrações não foram modificados. Marcas, menus e cores internos são restaurados ao sair da Home; teste específico cobre a navegação. PRs 37 e 38, main e produção preservados. Sem merge. A aprovação visual permanece necessária antes de avançar para outras páginas ou produção.
