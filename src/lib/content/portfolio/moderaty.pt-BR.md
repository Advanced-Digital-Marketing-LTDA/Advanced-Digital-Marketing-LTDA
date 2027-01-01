title: Criação de aplicativo web: Moderaty | ADM
description: Como criamos o Moderaty, app de moderação de comentários para criadores do YouTube. Suas regras vêm primeiro, a IA avalia o resto e você decide.

# Moderaty, | moderação de comentários para criadores do YouTube

O Moderaty é um aplicativo nosso para criadores que querem voltar a ler os comentários sem passar antes pelos de ódio.

[Visitar moderaty.com](https://moderaty.com/)

- **Tipo** Aplicativo web, produto nosso
- **Feito com** SvelteKit, TypeScript, OpenAI, Stripe
- **Licença** PolyForm Shield, código-fonte disponível

![Moderaty: página inicial no computador](moderaty-home)

![Moderaty: fila de revisão com comentários fictícios](moderaty-queue)

![Moderaty: página inicial no celular](moderaty-phone)

## O pedido

Um criador ocupado não consegue ler todos os comentários, e uma lista de palavras bloqueadas não entende o que as pessoas querem dizer. O Moderaty precisava resolver os casos óbvios sozinho, perguntar sobre os outros e mostrar o motivo de cada decisão.

## O design

- **Cores:** Escuro, chapado e com um só vermelho.
- **Letras:** Archivo para leitura, JetBrains Mono nos carimbos.
- **O carimbo:** Cada decisão aparece como uma carimbada. Cartões e botões têm cantos arredondados, e o carimbo tem cantos retos.
- **Página inicial:** Comentários fictícios chegam um a um e são julgados enquanto você olha.

## O que descartamos

- **IA para tudo.** Suas palavras-chave e seus usuários bloqueados vêm primeiro, porque isso você já decidiu.
- **Agir por palpite.** Quando a nota é incerta, o comentário espera por uma pessoa.
- **Degradês, brilhos e sombras.** Bordas finas e dois tons de escuro cumprem esse papel.

## Como foi feito

O criador conecta o canal com o login do Google. Os comentários novos passam pelas regras dele, e um modelo da OpenAI avalia o que sobra. Um registro guarda cada ação e o motivo. Um modo de teste mostra o que o Moderaty faria antes de mexer em qualquer comentário. As chaves de acesso ao canal ficam criptografadas.

## O que o criador controla

As regras, a lista de bloqueados, o rigor da avaliação e a fila de comentários sem decisão. Ele pode usar a nossa versão hospedada ou rodar o Moderaty no próprio servidor.

## Conte de qual aplicativo você precisa

[Ver planos de app](/pt-br/servicos/web-development/#apps)
