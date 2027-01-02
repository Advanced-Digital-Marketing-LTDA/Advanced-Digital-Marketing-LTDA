title: test-lock: proteja seus testes da IA | ADM
description: O test-lock é um plugin do Claude Code e uma verificação no GitHub que impede ferramentas de IA de enfraquecer os testes de um projeto.

# test-lock, | uma proteção para os testes do seu software

O test-lock é para desenvolvedores que deixam a IA escrever código e ainda precisam de testes confiáveis.

[Ver o test-lock no GitHub](https://github.com/Advanced-Digital-Marketing-LTDA/test-lock)

- **Tipo** Ferramenta para desenvolvedores, projeto nosso
- **Funciona com** Claude Code, GitHub
- **Feito com** Python
- **Licença** PolyForm Shield, código-fonte disponível

![test-lock: o test-lock recusando uma edição](test-lock-refusal)

## O pedido

Peça a uma ferramenta de IA que resolva um teste que está falhando, e ela pode consertar o código ou afrouxar o teste. Nos dois casos, o teste passa. Usamos ferramentas de IA para programar todos os dias, então criamos o test-lock para barrar o segundo caminho.

## O design

O test-lock diz não em palavras simples. Cada recusa informa o arquivo, o que a edição enfraqueceria e o que fazer.

## O que descartamos

- **Confiar em instruções.** O test-lock confere a edição em si.
- **Travar testes ruins.** Ele revisa antes os testes que você já tem e aponta os que não conseguem falhar.
- **Conferir em um só lugar.** Ele atua enquanto a IA edita e de novo no GitHub, antes de a mudança entrar.

## Como foi feito

Ele foi escrito em Python e recusa 31 comportamentos, como remover uma verificação, pular um teste ou dizer que tudo passou sem rodar os testes por completo. Também quebra seu código de propósito para achar testes que continuam passando quando deveriam falhar. Alguns padrões vêm de dois projetos de código aberto, com crédito no código.

## Precisa de um software com verificações como essas?

[Ver planos de app](/pt-br/servicos/web-development/#apps)
