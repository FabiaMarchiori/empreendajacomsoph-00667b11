# Marca oficial V2 no aplicativo

A implementação parte do commit `d2be2b9`. O anexo recebido se chama `Kit_EmpreendaJa_Soph_V2.rar`. O README interno identifica a edição como **V2 Corrigido**. Os WebP de desktop e mobile, o símbolo S, os dois fundos de login, os favicons e os ícones PWA foram copiados do kit. A imagem de compartilhamento foi composta em 1200 × 630 px com a logo oficial centralizada sobre `#081421`.

## Aplicações e capturas

| Área | Verificação |
| --- | --- |
| Login e cadastro | [Login desktop](marca-v2/login-1366.jpg), [login mobile](marca-v2/login-402.jpg), [cadastro mobile](marca-v2/cadastro-402.jpg). Os fundos são específicos por largura. O único grafismo de marca no login é a logo centralizada. |
| Navegação e Home | [Sidebar aberta](marca-v2/home-1366.jpg), [sidebar recolhida](marca-v2/sidebar-recolhida-1366.jpg), [cabeçalho e menu inferior mobile](marca-v2/home-402.jpg), [menu lateral mobile](marca-v2/sidebar-mobile-402.jpg), [rodapé](marca-v2/rodape.jpg). |
| Fornecedores e Categorias | [Desktop](marca-v2/fornecedores-importadoras-25-categorias-1366.jpg) e [mobile](marca-v2/fornecedores-importadoras-25-categorias-402.jpg). A marca entra no layout compartilhado. Os 15 cards mantiveram 230 px e três colunas em desktop, 224 px e duas colunas a 402 px. |
| Soph IA e Soph Gestão 2.0 | [Chat mobile](marca-v2/soph-402.jpg), [Gestão desktop](marca-v2/gestao-soph-gestao-1366.jpg) e [Gestão mobile](marca-v2/gestao-soph-gestao-402.jpg). O chat mantém o avatar da assistente e recebe a marca no layout principal. O ERP individual tem o S no seu cabeçalho e conserva o nome do módulo. |
| Jurídico | [Termos no mobile](marca-v2/termos-402.jpg). Termos, Privacidade, Cookies, Cancelamento e Aviso Soph IA usam a mesma marca no cabeçalho jurídico. |
| Favicon e PWA | [Amostra dos arquivos servidos](marca-v2/favicon-e-pwa.jpg). O favicon ICO e os quatro PNGs foram decodificados no Chromium. O manifest declara ícones independentes para `any` e `maskable`. |

As 42 rotas no levantamento passaram nas duas larguras principais, a 1366 × 768 e 402 × 844. Em 375 e 430 px, a amostra adicional incluiu Home, login, Categorias, Soph e Soph Gestão. As verificações registraram a origem da imagem, o carregamento, `object-fit: contain`, a ausência de filtros da marca e a largura do documento. Consulte a [matriz de rotas](marca-v2/rotas.csv). As rotas protegidas foram avaliadas com sessão e dados fictícios. O login foi testado também com teclado e reconhecimento dos rótulos, alternância da visibilidade da senha e validação dos campos e termos no cadastro.

## Arquivos e compatibilidade

- `src/assets/brand/` contém cinco arquivos de uso direto. O PNG transparente mestre, a variante opaca, as referências e a prancha de conferência permanecem no kit original, fora do deploy.
- `AppLayout`, `AppSidebar`, `Footer`, `ProtectedRoute`, `EcosystemProtected`, `LegalLayout`, `Login`, `ForgotPassword`, `ResetPassword`, `Obrigado`, `BolsasGate` e `BolsasIncluded` apontam para a marca V2. O componente `Overview` do Soph Gestão aplica o símbolo S com o nome existente do módulo. Os estados de carregamento e erro que já exibiam marca usam essas mesmas fontes. A auditoria de rotas verificou a presença de um único ERP registrado no aplicativo.
- `index.html`, `vite.config.ts`, `public/manifest.webmanifest`, `public/sw.js`, `public/_headers` e os arquivos públicos de imagem cuidam dos favicons, PWA, cache e imagem social. A URL canônica e o `og:url` de produção são preservados. As tags de imagem do Deploy Preview apontam para o próprio preview para que a arte possa ser conferida antes da publicação. Os endereços públicos históricos servem os novos arquivos para manter compatibilidade, inclusive com o template de e-mail que já referencia a logo. O template e a integração de e-mail foram preservados.
- O service worker troca somente os caches de shell do aplicativo. A migração em Chromium foi testada no mesmo endereço, com troca de controlador, preservação do cache independente e leitura offline de manifest, favicon e ícones. `id`, `start_url`, `scope`, nome e modo de exibição coincidiram com os valores anteriores.

## Testes e limites

- Build Vite, TypeScript (app e configuração), auditoria dos recursos públicos e a matriz visual passaram. Vitest registrou 270 aprovados, 9 ignorados e 2 falhas anteriores. O Playwright jurídico registrou 28 aprovados e 2 falhas anteriores, ambas na expectativa desatualizada do placeholder da Soph. O ESLint repetiu 25 erros e 13 avisos.
- **Impeccable 4.13.1** orientou a revisão de escala e acabamento da tela existente. **UI/UX Pro Max 2.15.0** orientou a associação dos rótulos aos campos, legibilidade e foco.
- A elegibilidade, a instalação e a abertura do PWA foram verificadas via DevTools Protocol em um perfil descartável do Chromium local. A atualização do atalho no iOS, Android e Edge depende do navegador e do cache do sistema operacional. A replicação das miniaturas por redes sociais depende do cache de cada plataforma. O preview exibe o recurso e as tags preparados para o compartilhamento.
- A reconstrução raster do kit preserva reflexos finos. A revisão no marinho, nos fundos de login e nas aplicações compactas não identificou retângulo indesejado ou serrilhado evidente nos tamanhos capturados.
