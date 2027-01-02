title: Ferramenta grátis: YouTube Comment Finder | ADM
description: Como criamos o youtubecommentfinder.app, ferramenta grátis que busca nos comentários de qualquer vídeo público do YouTube, sem login nem extensão.

# YouTube Comment Finder, | uma ferramenta de busca grátis

Criamos esta ferramenta para quem se lembra de um comentário no YouTube e não consegue achá-lo de novo.

[Visitar youtubecommentfinder.app](https://youtubecommentfinder.app/)

- **Tipo** Ferramenta web grátis, produto nosso
- **Feito com** SvelteKit, TypeScript, SQLite

![YouTube Comment Finder: página inicial no computador](finder-home)

![YouTube Comment Finder: página inicial no celular](finder-phone)

## O pedido

O YouTube não oferece aos espectadores uma busca nos comentários, então criamos uma. Cole o link de um vídeo, digite uma palavra, uma frase ou uma @menção e leia os resultados. A ferramenta também apresenta o Moderaty aos criadores.

## O design

A ferramenta é a página inicial. A busca fica no topo e a explicação vem abaixo. O fundo escuro e o vermelho são os mesmos do Moderaty, então os dois parecem da mesma família. Quando algo dá errado, a mensagem diz o que aconteceu e o que fazer.

## O que deixamos de fora

- **Login.** Você pesquisa sem criar conta.
- **Extensão de navegador.** É uma página web, então funciona no celular também.
- **Página de vendas antes da ferramenta.** A busca é a primeira coisa na tela.

## Como foi feito

Usamos SvelteKit e o serviço oficial de dados do YouTube. O YouTube limita o quanto podemos consultar por dia, então cada visitante tem três vídeos por dia e pode continuar pesquisando neles. A contagem diária usa um código embaralhado no lugar do endereço IP.

## Uma ferramenta grátis traria clientes para você?

[Ver planos de app](/pt-br/servicos/web-development/#apps)
