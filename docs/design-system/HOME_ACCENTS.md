# Home — degradê dos destaques e marca original, Preview 39

Refinamento validado com Impeccable e UI/UX Pro Max, sem nova identidade. Degradê framboesa `#ED527F` → champagne `#D4A57E` → marfim `#FAF7F3` aplicado ao nome na Hero e ao destaque do título de ferramentas. Texto comum preservado.

Sidebar e menu inferior mantêm o marinho; somente o item ativo recebe o degradê, com conteúdo marinho para contraste. Ícones inativos ficam brancos. Ações Último acesso, Favoritos, Histórico e Suporte mantêm texto branco e fundo marinho acetinado; suas bordas e traços dos ícones recebem o mesmo degradê. O SVG contém apenas uma definição de pintura para os ícones existentes, sem substituí-los.

A logomarca `logo-oficial-cropped.png` e o símbolo `icone-oficial.png`, já existentes antes do redesign, foram restaurados na sidebar, cabeçalho mobile e rodapé. Nenhum arquivo de imagem foi criado ou modificado. `object-fit: contain` preserva as proporções da marca.

## Validação

- TypeScript e build aprovados; 33 testes aprovados.
- Estilos computados, retângulos e fontes de imagens dos nove cards idênticos ao estado anterior em desktop 1366px e mobile 402px. As duas sequências cromáticas permanecem intactas.
- Hero mantém imagem, dimensões e composição; apenas o nome recebe o degradê solicitado.
- Navegação ativa, ícones inativos brancos, quatro bordas/ícones degradês e arquivos originais da marca conferidos no navegador.
- Fallback de texto rosa quando background-clip não estiver disponível; cores de sistema preservadas em forced-colors.
- Inspeção visual desktop e mobile. Nenhuma alteração em páginas internas, dados, Supabase ou permissões.

[Desktop](home-accents/desktop.png) · [Mobile 402px](home-accents/mobile-402.png) · [Validação](home-accents/validation.json)

Somente Preview39, sem merge ou publicação em produção. Esta restauração da marca substitui a pendência anterior de fornecimento de letras claras.
