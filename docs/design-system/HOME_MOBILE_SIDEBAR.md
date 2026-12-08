# Sidebar lateral mobile — Preview39

O painel mobile é renderizado em um portal Radix, fora do marcador de identidade da Home. Por isso não herdava os estilos já aplicados ao desktop.

`Sidebar` agora aceita uma classe opcional exclusiva do painel mobile. `AppSidebar` fornece `home-official-mobile-sidebar` apenas na rota Home. O CSS dessa classe aplica o fundo marinho, degradê framboesa/champagne/marfim ao item ativo e às iniciais, texto marinho sobre o degradê, demais textos/ícones brancos e foco champagne. As bordas e sombras ciano do item ativo foram substituídas. A marca original e a geometria não mudam.

Validação: painel aberto em 320, 402 e 430px, estilos computados do item ativo/avatar, ícones inativos brancos, logo original e fechamento com Escape. A rota Fornecedores não recebe a classe, preservando sua sidebar anterior. TypeScript, build e 33 testes Home/banner aprovados.

[Captura da sidebar aberta em 402px](home-mobile-sidebar/mobile-402.png) · [Validação](home-mobile-sidebar/validation.json)

Nenhuma alteração no menu inferior, cards, Hero ou demais componentes. Sem merge ou publicação em produção.
