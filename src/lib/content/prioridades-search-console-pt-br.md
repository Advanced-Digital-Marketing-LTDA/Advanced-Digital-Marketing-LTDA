---
title: "Como usar o Search Console para priorizar SEO"
meta_title: "Análise do Search Console para SEO: o que corrigir primeiro"
meta_description: "Análise do Search Console para SEO: defina datas, mercado e páginas, separe as consultas ocultas e escolha a próxima correção sem prever com amostra pequena."
published: "2026-12-20"
updated: "2026-12-20"
---

# Como usar o Search Console para priorizar SEO

**Autor:** Andrew Philip Weilbacher, fundador da Advanced Digital Marketing LTDA.

## Resumo

Uma análise do Search Console para SEO aponta a próxima correção mesmo quando o site tem pouco volume. Primeiro defina o período, o mercado e as páginas que você vai ler. Depois separe as consultas que aparecem na tabela dos dados que o Google esconde, confira se cada busca cai na página certa e se essa página está indexada com a URL canônica esperada. Escolha uma mudança que os dados sustentam e não faça projeção de tráfego com amostra pequena.

## Principais pontos

- As datas do Search Console seguem o horário do Pacífico, e os dias mais recentes podem ser preliminares. Feche o período antes de comparar qualquer coisa.
- Os totais do gráfico incluem consultas anonimizadas que a tabela não lista, então a soma das linhas visíveis pode ficar abaixo do total.
- A tabela mostra no máximo 1.000 linhas, e um filtro de página pode mudar a forma de agregar os dados.
- Leia uma base pequena como uma lista do que investigar. Ela não prevê quanto uma correção vai render.
- Escolha a próxima correção comparando cada busca com a página que deveria responder a ela e com o estado técnico dessa página.

## Defina datas fechadas, mercado e páginas no Search Console

Antes de abrir a lista de consultas, decida qual recorte dos dados você vai ler. São três limites.

**Datas.** O relatório de Desempenho registra [todas as datas no horário do Pacífico](https://support.google.com/webmasters/answer/17011259), e os dados coletados [costumam ficar disponíveis em 2 a 3 dias](https://support.google.com/webmasters/answer/17010575). Termine o período pelo menos três dias antes de hoje e anote "horário do Pacífico" ao lado das datas. O horário de Brasília fica algumas horas à frente do horário do Pacífico, então o "ontem" do seu CRM não cobre as mesmas horas que o "ontem" do relatório. Isso pesa quando você cruza cliques com contatos recebidos pelo formulário ou pelo WhatsApp.

**Mercado.** Se o site atende o Brasil e outro país, ou tem versões em português e em inglês, decida qual mercado está em análise. O Google [identifica o idioma pelo conteúdo visível](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), e não pelo atributo lang nem pela URL, e recomenda um idioma por página. Se as páginas em português ficam numa pasta própria, como /pt-br/, um filtro de página isola essa versão. Use o filtro de País, com "Brasil", quando a pergunta for de onde vêm as buscas, e o filtro de página quando a pergunta for qual versão do site a pessoa encontrou.

**Páginas.** Decida se vai ler a propriedade inteira ou uma página. O gráfico é [sempre agregado por propriedade](https://support.google.com/webmasters/answer/17011259), enquanto a tabela pode agregar por página na dimensão Páginas. O Google também atribui o clique à URL canônica, e não à URL que a pessoa visitou, então uma URL duplicada pode aparecer com os números da canônica. Anote qual visão você escolheu.

## Separe as consultas visíveis dos dados ocultos

Quem trata a tabela de consultas como completa lê errado um site pequeno.

O Google [omite algumas consultas para proteger a privacidade dos usuários](https://support.google.com/webmasters/answer/17011259). Essas consultas continuam nos totais do gráfico, a menos que você aplique um filtro de consulta. A tabela [mostra no máximo 1.000 linhas](https://support.google.com/webmasters/answer/17010575) e pode deixar de fora linhas raras de cauda longa que o gráfico ainda conta. A exportação de dados em massa traz mais linhas, mas [deixa em branco o texto das consultas anonimizadas](https://support.google.com/webmasters/answer/12917991).

Coloque dois números lado a lado:

1. **Total do gráfico.** Cliques e impressões da propriedade no período fechado, com as consultas anonimizadas.
2. **Soma das consultas visíveis.** Os cliques e impressões que você consegue somar nas linhas que a tabela lista.

A diferença entre os dois é um volume que existe, mas que não dá para ligar a nenhuma consulta. Num site pequeno, essa diferença pode ser a maior parte do total. Deixe esse volume sem atribuição: tentar adivinhar quais foram essas buscas contamina todas as decisões seguintes.

Os filtros têm outra armadilha. Com um filtro de página, [a agregação pode mudar](https://support.google.com/webmasters/answer/17010575), e "corresponde" mais "não corresponde" pode não fechar com o total sem filtro. Se você dividir o site em seções com filtros, compare cada seção com ela mesma ao longo do tempo, sem somar as seções.

## Confira a página responsável e a evidência técnica

Com o que é visível em mãos, faça duas perguntas para cada consulta ou página que aparece.

**A página certa responde a essa busca?** Cada busca que importa precisa de uma página dona dela. Liste as consultas visíveis, anote a página que o Google mostrou para cada uma (troque a tabela para a dimensão Páginas ou filtre pela consulta) e compare com a página que você queria. Três situações merecem registro:

- Aparece a página prevista. A dona está certa, e a pergunta passa a ser se ela responde bem o bastante.
- Aparece outra página, como um post do blog numa busca de serviço. Isso aponta para dono indefinido ou sinais internos fracos. O mesmo desencontro entre busca e página é uma das etapas do [diagnóstico de visitas sem leads qualificados](/pt-br/blog/visitas-sem-leads-qualificados/).
- Várias páginas dividem as impressões da mesma busca. Há sobreposição entre páginas, e uma delas precisa virar a dona.

**A página dona está tecnicamente em ordem?** Para as páginas que importam, abra a [Ferramenta de inspeção de URL](https://support.google.com/webmasters/answer/9012289) e confira se a página está indexada e se a canônica escolhida pelo Google é a mesma que você declarou. Como os dados vão para a canônica, uma página sem números pode estar passando os dados para outra URL. Se o site tem [versões em português e em inglês](/pt-br/blog/seo-site-bilingue/), confirme que cada versão [lista a si mesma e todas as outras](https://developers.google.com/search/docs/specialty/international/localized-versions) no hreflang. O Google ignora as anotações quando duas páginas não apontam uma para a outra.

Registre o que encontrar numa planilha curta. O exemplo abaixo mostra só o formato.

### Planilha de demonstração (valores ilustrativos, não são dados de clientes)

| Observação | Página dona | Checagem técnica | Correção candidata |
|---|---|---|---|
| Busca de orçamento mostra um post do blog | A dona prevista é a página de serviço | Página de serviço indexada, canônica correta | Reforçar links internos e o encaixe da página de serviço com a busca |
| Impressões divididas entre duas páginas parecidas | Sem dona única | As duas indexadas | Juntar as páginas ou diferenciar o objetivo de cada uma |
| Página em inglês aparece para buscas feitas no Brasil em português | Dona no idioma errado | hreflang sem o link de volta | Incluir hreflang recíproco nas duas versões |
| Página sem dados no período | Desconhecida | Canônica aponta para outra URL | Corrigir a canônica e ler de novo |

## Escolha a próxima correção sem prever resultado com amostra pequena

Com uma base pequena, o objetivo é escolher a próxima investigação e a próxima correção.

Ordene as correções candidatas pela força da evidência:

1. **Bloqueios técnicos primeiro.** Página não indexada não aparece na busca, e página cujos dados vão para uma canônica inesperada não é a URL que o Google mostra. Essas correções têm um antes e depois que dá para conferir no próprio Search Console.
2. **Conflitos de página dona em segundo.** Quando a página errada aparece numa busca importante, corrigir a dona é uma mudança de estrutura que não depende de volume.
3. **Conteúdo e snippet por último.** Reescrever título ou texto para melhorar a taxa de cliques exige impressões suficientes para ler o resultado, e um site pequeno pode não ter.

Faça uma mudança por vez, anote a data e leia de novo o mesmo período fechado depois de passar tempo suficiente para os dados ficarem completos. Use os mesmos limites que você definiu no começo. Com poucos cliques, um único clique mexe muito numa taxa, então descreva a mudança em números absolutos e não declare tendência.

## Base da ADM: como ler 2 cliques e 155 impressões

Guardamos esta base de uma auditoria da propriedade da Advanced Digital Marketing LTDA. Os dois números abaixo são dados reais da ADM.

| Item | Base da ADM |
|---|---|
| Período | 7 de julho a 4 de outubro de 2026 (horário do Pacífico), 90 dias |
| Escopo | Propriedade inteira (totais do gráfico), sem filtro de país nem de pasta |
| Cliques | 2 |
| Impressões | 155 |
| CTR (calculado: 2 ÷ 155) | Cerca de 1,3% |
| Lista de consultas visíveis | Incompleta: os totais incluem buscas que a tabela não lista |

**Como ler os totais.** O Google mostrou o site 155 vezes em 90 dias, cerca de 1,7 impressão por dia, e duas pessoas clicaram. Isso confirma que o Google exibe o site para algumas buscas. Como as linhas visíveis não cobrem o total, não dá para ordenar quais consultas importam mais.

**Limites.** O CTR de cerca de 1,3% depende de dois cliques. Mais um clique levaria a taxa para perto de 1,9%, então ele não diz nada confiável sobre títulos ou snippets. Os números são do gráfico da propriedade inteira e misturam as versões em inglês e em português do site, além de buscas feitas no Brasil e fora dele. Somar visões filtradas não separa esses mercados com segurança. E como a lista de consultas é incompleta, qualquer lista que tiremos descreve só uma parte das 155 impressões.

**Como faríamos o recorte do Brasil.** Num período novo, também fechado, criaríamos duas visões e compararíamos cada uma com ela mesma ao longo do tempo: uma com o filtro de País em "Brasil" e outra com o filtro de página na pasta /pt-br/. A primeira mostra o que o comprador brasileiro buscou. A segunda mostra o que a versão em português recebeu, venha a busca de onde vier.

**Nosso próximo passo.** Seguindo a ordem acima, começaríamos pelas checagens técnicas: confirmar que cada página de serviço em português está indexada com a canônica esperada, que as versões em português e em inglês se citam corretamente no hreflang e que as páginas que aparecem nas consultas visíveis são as que queremos como donas. Cada checagem pode ser conferida no Search Console, e nenhuma depende de uma amostra tão pequena gerar uma taxa confiável.

## Perguntas frequentes

**Por que as linhas de consulta não somam o total no Search Console?**
As consultas anonimizadas ficam fora da tabela, mas entram nos totais do gráfico, e a tabela mostra no máximo 1.000 linhas. A diferença é um volume real que não dá para ligar a uma consulta listada.

**O Search Console usa o horário de Brasília?**
Não. Todas as datas seguem o horário do Pacífico. Os dias recentes podem ser preliminares e os dados costumam chegar em 2 a 3 dias, então termine o período alguns dias antes de hoje e ajuste a janela quando cruzar com contatos registrados no horário de Brasília.

**Posso somar visões com filtro de página para chegar ao total do site?**
Não com segurança. O filtro de página pode mudar a agregação, e "corresponde" mais "não corresponde" pode não fechar com o total. Compare cada visão filtrada com ela mesma ao longo do tempo.

**Quantos dados preciso antes de avaliar uma mudança de título ou snippet?**
Não existe um número fixo, mas com poucos cliques um único clique muda muito o CTR. Comece pelas correções técnicas e de página dona, que dá para conferir sem amostra grande.

**Vale usar a exportação de dados em massa?**
Se você precisa de mais linhas do que o relatório mostra, sim. Ela ainda deixa em branco o texto das consultas anonimizadas, então aplique os mesmos limites de data, mercado e página quando trabalhar com ela.

## Próximo passo

Se os dados do seu Search Console são poucos e você não sabe qual correção vem primeiro, o nosso [serviço de SEO técnico](/pt-br/servicos/technical-seo/) encontra problemas de rastreamento, indexação e canônica e entrega um caminho com escopo definido, do diagnóstico à implementação e à validação. [Fale com a ADM](/pt-br/contato/) e mande o endereço do site e o mercado que você atende para começar esse diagnóstico.
