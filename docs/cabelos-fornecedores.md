# Perucas e Cabelos — expansão do padrão premium

Rota real: `/fornecedores/importadoras-25/categoria/perucas-e-cabelos`. Consulta somente SELECT confirmou oito registros. Contador dinâmico, nomes/códigos/dados preservados; cinco registros recentes sem logo/mockup mantêm NOVO e fallback existentes.

## Seleção e pendência

Recebidos oito produtos individuais, Hero e protótipo. Sete produtos usados: seis uma vez e o aplique castanho com presilhas duas vezes (primeiro e último cards da ordem alfabética). A peruca loira ondulada `Imagem do ChatGPT 5 de dez. de 2026, 18_50_13-2.png` tem fundo cinzento residual visível na composição sobre azul-marinho e foi descartada, sem recortar fios ou alterar sua aparência. Pendente arquivo limpo desse modelo para completar as oito imagens distintas. Não foi gerada nem buscada substituta.

Preservados fios, cachos, tranças, volume, cabeças de manequins, proporções e sombras. WebP 320/640, com alfa conferido byte a byte contra o PNG redimensionado. Sem filtros, recoloração, espelhamento, colagens ou recorte agressivo. Nenhum cosmético ou chapinha nos cards. Hero original completa em 1672 × 941, com texto dinâmico e Cabelos em turquesa. Protótipo apenas referência.

## Referências e associação

Consultadas as três referências comerciais cadastradas (CASANOVA, LIQUIDA LACES e YELLOW HAIR). Cinco registros não possuem referência adicional; imagens genéricas compatíveis sem inventar especialidades. LIQUIDA recebe lace conforme seu nome/referência. Nenhuma imagem é atribuída a cabelo humano, natural ou fibra sintética, nem confirma estoque, composição, qualidade, modelo ou origem.

| ID / código | Fornecedor | PNG | Referência |
|---|---|---|---|
| 208 / F013 | CASANOVA | Imagem do ChatGPT 5 de dez. de 2026, 18_50_19-5.png | Cadastro de variedades; aplique genérico compatível com a categoria, sem afirmar especialidade exclusiva. |
| 476 / F323 | CHARME HAIR | Peruca Afro Cacheada Preta Isolada-1.png | Sem referência comercial adicional cadastrada; peruca genérica da categoria. |
| 477 / F324 | 𝐋𝐈𝐋𝐈 𝐇𝐀𝐈𝐑 𝐂𝐀𝐁𝐄𝐋𝐎𝐒 | Imagem do ChatGPT 5 de dez. de 2026, 18_50_17-4.png | Sem referência comercial adicional cadastrada; bob genérico da categoria. |
| 478 / F325 | LINDA HAIR SÉ | Extensão de cabelo loiro ondulado-3.png | Sem referência comercial adicional cadastrada; alongamento genérico da categoria. |
| 256 / F158 | LIQUIDA LACES BRASIL OFICIAL | Imagem do ChatGPT 5 de dez. de 2026, 18_50_15-3.png | Nome e referência comercial mostram laces/perucas; lace cacheada ilustrativa. |
| 479 / F326 | MUSA HAIR | Trança Jumbo Preta com Argola Dourada-2.png | Sem referência comercial adicional cadastrada; tranças genéricas da categoria. |
| 480 / F327 | SOL HAIR | Imagem do ChatGPT 5 de dez. de 2026, 18_50_09-1.png | Sem referência comercial adicional cadastrada; peruca ondulada genérica. |
| 261 / F163 | YELLOW HAIR L LOJA DE CABELOS | Imagem do ChatGPT 5 de dez. de 2026, 18_50_19-5.png | Referência mostra cabelos e fibras/alongamentos; aplique ilustrativo sem atribuir composição ao arquivo. |

Fontes, hashes e exclusões: `cabelos-assets.json`. Associações fixas por ID e repetição afastada nas extremidades.

## Preservação

Somente registro, assets, testes e docs específicos. Componente/CSS compartilhados intactos, dez categorias anteriores preservadas, seis ocultas/16 visíveis mantidas (incluindo d6c2bac). Sem alterações em dados, hooks, Supabase, autenticação, permissões ou funcionalidades. PR36 Draft; sem merge ou produção.

## Pendência do fallback de LILI HAIR

O ID 477 não tem logo e seu nome original usa letras matemáticas Unicode (`𝐋𝐈𝐋𝐈 𝐇𝐀𝐈𝐑 𝐂𝐀𝐁𝐄𝐋𝐎𝐒`). O nome completo permanece legível e inalterado, mas o fallback existente em `SupplierLogo.tsx` extrai unidades UTF-16 com `w[0]` e exibe símbolos nas iniciais. Não foi criado um logo fictício, não se alterou o cadastro e não se modificou o componente compartilhado, conforme a restrição do pedido. Para concluir esse detalhe, é necessário o logo original ou autorização específica para corrigir o fallback Unicode compartilhado. Os outros quatro fallbacks permanecem normais.
