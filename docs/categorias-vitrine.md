# Vitrine de categorias — imagens e escopo

Rota real: `/fornecedores/importadoras-25/categorias`; componente `ImportadorasCategorias.tsx`. Mesmos 15 IDs/slugs/rotas, nomes de apresentação, ordem alfabética, contagens dinâmicas e NOVA do hook existente. Sete categorias ocultas e transferência para Games preservadas; nenhum hook ou dado alterado.

## Associação

| Categoria | PNG | Tom |
|---|---|---|
| Acessórios e Laços | Laço Rosa com Presilhas Douradas e Pérolas-1.png | turquoise |
| Aviamentos, Armarinhos e Artesanato | Kit de Costura Colorido em Destaque-2.png | emerald |
| Bijouterias e Semijoias | Joias Douradas com Pérolas e Gemas-3.png | blue |
| Bolsas, Mochilas e Malas | Bolsa Quilted e Mala Rose Gold-2.png | magenta |
| Cosméticos e Perfumes | Trio de Cosméticos em Rosa e Dourado-3.png | coral |
| Embalagens Personalizadas | Sacola e Presente Rosa com Laço Dourado-3.png | blue |
| Games e Eletrônicos | Controle e Headset Gamer Brancos-1.png | emerald |
| Garrafas e Marmitas | Imagem do ChatGPT 6 de dez. de 2026, 12_01_03-8.png | turquoise |
| Maquiagem | Kit de Maquiagem em Tons Rosados-3.png | violet |
| Papelaria Fofa | Caderno Rosa e Canetas Fofas-1.png | violet |
| Películas e Capinhas | Capinha Rosa com Coração de Glitter-2.png | blue |
| Perucas e Cabelos | Peruca Ombré com Extensões Onduladas-3.png | magenta |
| Presentes e Pelúcias | Urso de Pelúcia com Presente e Coração Rosa-1.png | turquoise |
| Unhas e Cílios | Conjunto de Cílios e Glitter Rosa-2.png | emerald |
| Utilidades Domésticas | Conjunto de Cozinha Rosa com Potes e Utensílios-3.png | blue |

As 15 composições foram fornecidas e aplicadas. Aviamentos recebeu posteriormente `Kit de Costura Colorido em Destaque-2.png`, preservando o layout, o selo e os dados reais.

Hero: 03 Sacolas e Presente em Neon.png. Protótipo somente referência: 01 Categorias de Importadoras  Oficial.png.

Todos os 15 produtos avaliados individualmente sobre azul-marinho; alfa real e sombras naturais preservados. WebP 320/640 com alfa conferido byte a byte contra PNG redimensionado. Sem filtros, recoloração, brilho artificial, recortes ou deformação. Fontes/hashes: categorias-vitrine-assets.json.

Estilos restritos à raiz `.importadoras-categories`; técnicas/tons de estúdio de Aviamentos reaproveitados sem modificar o CSS dos fornecedores. Contagem, seta circular e NOVA em degradê perolado #E7F6FC/95%, texto #0B3045 opaco. Contagem semibold, altura mínima 30 px e largura pelo conteúdo; seta de 33 px. A área de interação continua sendo o card inteiro (botão nativo). Card é um botão nativo, sem controles aninhados; foco visível/teclado e rotas existentes preservados.

Nenhuma das 15 páginas individuais, Hero/cards/associações/logos de fornecedores, Home, Central, sidebar, cabeçalho, menu inferior, rodapé, autenticação ou permissões alterada. PR36 Draft; sem merge/produção.

Refinamento final: integração da mesma Hero por máscara suave; seis camadas de degradê com iluminação central, superfície e borda superior na cor de cada card. Escala óptica ajustada somente onde há espaço; Embalagens e Presentes no desktop preservam a escala anterior para evitar invasão do título. Nenhum asset ou página individual alterado.

## Validação do refinamento

Build e TypeScript app/node passaram. Lint dos três TS/TSX da vitrine passou. Suíte completa: 259 testes passaram, nove ignorados e duas falhas preexistentes em `src/legal/legal.test.tsx` (cadastro sem chamada esperada e data antiga no texto jurídico). Ambas reproduzidas no commit anterior `1519190`, em worktree separado. Lint global: 25 erros e 13 avisos em arquivos não alterados; sem correções fora do escopo. Aviso preexistente de chunk maior que 500 kB no build.

Navegador: contagens de snapshot real e tráfego de autenticação/contatos interceptado, sem escrita externa. Verificados 15 cards/fotos, sete categorias ocultas, nomes e ordem, NOVA real, `contain` sem filtros, sem overflow ou produto sobre texto. Larguras 320/360/375/390/430/768/1366/1440 px; desktop três colunas com ambas as posições da sidebar. Nenhuma mudança de dimensões, breakpoints ou espaçamento da grade. As páginas individuais, componentes compartilhados, dados e todos os assets permanecem idênticos ao commit anterior.
