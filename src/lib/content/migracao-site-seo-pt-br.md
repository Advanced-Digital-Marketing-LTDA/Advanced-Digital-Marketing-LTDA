---
title: "Migração de site e SEO: como trocar de site sem perder páginas úteis"
meta_title: "Migração de site e SEO: mapa de URLs, testes e monitoramento"
meta_description: "Vai trocar de site? Veja como levar cada URL e formulário ao endereço novo, rodar 10 testes de SEO na publicação e registrar cada defeito até resolver."
published: "2027-01-05"
updated: "2027-01-05"
---

# Migração de site e SEO: como trocar de site sem perder páginas úteis

**Autor:** Andrew Philip Weilbacher, fundador e operador da Advanced Digital Marketing LTDA (ADM), com 14 anos de experiência em desenvolvimento de MarTech, marketing digital e automação.

## Resumo

Cuidar do SEO em uma migração de site é dar a cada página útil do site antigo um destino testado no site novo. Quem chega pelo Google, por um link antigo ou pelos favoritos precisa cair, em um passo só, na página que resolve a mesma coisa. Monte uma lista única com as URLs que trazem cliques, contatos e links, e inclua nela os formulários, os botões de WhatsApp e os arquivos para baixar. Ligue cada linha à página nova que faz o mesmo trabalho. Antes de publicar, teste os redirecionamentos, o conteúdo renderizado, as tags canonical e as versões de idioma. Depois, mantenha dois registros: os defeitos, que alguém conserta, e os números da busca, que você compara. A demonstração abaixo acompanha uma empresa inventada pelo mapa de URLs, pelos testes e pelo registro de defeitos. Os três servem de checklist para a sua migração.

## Principais pontos

- Liste as funções junto com as páginas. Um formulário de assistência técnica pode trazer mais contatos do que uma página com cinco vezes mais cliques.
- Ligue a página antiga à nova pela tarefa do visitante. A home é o destino errado para quase toda URL antiga.
- Use um redirecionamento permanente por URL e mantenha por pelo menos um ano.
- Segure a publicação quando falhar o teste de redirecionamento, de canonical, de indexação ou de formulário.
- Anote defeitos e oscilações da busca em listas separadas. Formulário quebrado tem responsável e conserto. Queda de cliques pede comparação antes.

## Antes de tudo, confirme se você precisa migrar

Migre quando a plataforma, o domínio ou a estrutura de URLs precisa mudar. Se o problema é texto fraco ou páginas que se repetem, corrija essas páginas no endereço em que estão e evite o risco.

Um [estudo da PageSpeed Matters com 982 sites](https://www.pagespeedmatters.com/resources/data-studies/migration-recovery), publicado em outubro de 2026, acompanhou o tráfego de busca estimado nos Estados Unidos de sites que trocaram de plataforma. Nos três primeiros meses, 48,1% caíram mais de 10% em relação ao nível anterior. Desses, 42,6% voltaram a pelo menos 90% do que tinham, e a recuperação levou quatro meses na mediana. De três a cinco meses depois da troca, o site típico estava com 78,4% do tráfego anterior, contra 87,8% nos sites comparáveis que não trocaram.

O tipo de mudança define o tamanho do trabalho:

| O que muda | Mapa de URLs e redirecionamentos | Alteração de Endereço no Search Console | O que testar |
|---|---|---|---|
| Só o layout, com as mesmas URLs | Não | Não | Renderização, canonical, funções |
| Plataforma ou estrutura de URLs, no mesmo domínio | Sim | Não | Tudo |
| Domínio ou subdomínio | Sim | Sim | Tudo |
| HTTP para HTTPS | Sim | Não | Redirecionamentos, canonical, sitemap |
| Só a hospedagem | Não | Não | Funções, velocidade, erros do servidor |

A terceira coluna segue a ajuda do Google sobre a [ferramenta Alteração de Endereço](https://support.google.com/webmasters/answer/9370220?hl=pt-BR), que serve para trocar de domínio ou subdomínio, depois que os redirecionamentos já estão no ar.

## Faça o inventário de URLs, funções e links

Junte várias fontes em uma lista só, porque cada uma deixa passar páginas que as outras mostram. O [guia do Google sobre migração de sites](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=pt-br) cita sitemaps, páginas mais visitadas, logs do servidor, o CMS e o relatório de links, e lembra de incluir imagens, vídeos e arquivos.

Anote para cada URL:

- **Cliques** no Search Console nos últimos três meses. Se o seu negócio tem época forte, salve também os mesmos meses do ano passado.
- **Contatos ou vendas** que começaram na página, pelo Analytics ou pelo CRM.
- **Links** de outros sites, pelo relatório de links do Search Console ou por uma ferramenta de backlinks.
- **A tarefa**, em uma frase: o que a pessoa vem fazer aqui?

Depois, percorra o site como cliente e liste o que ele faz. Formulário, botão de WhatsApp, telefone, download, agendamento, área do cliente e evento de conversão quase nunca aparecem em uma exportação de URLs. Para cada função, escreva o que acontece depois do clique: quem recebe o aviso, qual campo do CRM é preenchido e qual evento dispara.

Exporte tudo antes de mexer no site antigo. Depois da troca, esse arquivo é o único registro de como ele funcionava.

## Ligue cada tarefa antiga a um destino equivalente

Mande cada URL antiga para a página nova que faz o mesmo trabalho. Se não houver nenhuma, escolha: crie a página, junte o conteúdo na página mais próxima que responda à mesma dúvida, ou deixe a URL sair do ar.

O guia do Google recomenda [redirecionamentos permanentes no servidor, direto para o endereço final](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=pt-br), pede para não mandar muitas URLs antigas para um destino irrelevante, como a página inicial do site novo, e diz que conteúdo removido deve responder 404 ou 410. Quando duas páginas antigas fazem o mesmo trabalho, o guia sobre [quando consolidar páginas](/pt-br/blog/quando-consolidar-paginas-seo/) ajuda a escolher qual fica antes da mudança.

### Mapa de URLs e funções para demonstração (ilustrativo, não são dados de clientes)

Uma fabricante inventada de torradores de café troca o site antigo em PHP por uma plataforma nova, no mesmo domínio. O site tem páginas em português e em inglês, para exportação.

| Linha | URL antiga | O que a pessoa faz ali | Cliques, 90 dias | Contatos, 90 dias | Sites com link | URL nova | Decisão |
|---|---|---|---|---|---|---|---|
| 1 | `/torrador-industrial.php` | Pede orçamento de torrador industrial | 480 | 14 | 9 | `/torradores/industrial/` | Mover |
| 2 | `/torrador-cafeteria.php` | Escolhe o modelo para a cafeteria e pede orçamento | 390 | 12 | 7 | `/torradores/cafeteria/` | Mover |
| 3 | `/torrador-15kg.php` | A mesma tarefa da linha 2 | 45 | 1 | 0 | `/torradores/cafeteria/` | Juntar à linha 2 |
| 4 | `/blog/custo-montar-cafeteria.php` | Calcula o investimento antes de comprar | 1.320 | 5 | 24 | `/guias/custo-montar-cafeteria/` | Mover com a tabela de custos |
| 5 | `/assistencia.php` | Abre chamado técnico e pede peça | 260 | 13 | 3 | `/assistencia-tecnica/` | Refazer o formulário e redirecionar |
| 6 | `/manuais/torrador-15kg.pdf` | Baixa o manual | 170 | 0 | 6 | Mesmo endereço | Manter |
| 7 | `/en/industrial-roaster.php` | Pede cotação de fora do Brasil | 110 | 6 | 4 | `/en/roasters/industrial/` | Mover, par da linha 1 |
| 8 | `/feira-2023.php` | Nada, a feira já passou | 0 | 0 | 0 | Nenhuma | Remover, responder 410 |
| 9 | `/representantes.php` | Procura o representante do estado | 140 | 4 | 2 | `/representantes/` | Mover com a lista por estado |

Fique de olho na linha 5, que some fácil em uma reforma de layout. A página de assistência é a quarta em cliques e a segunda em contatos: tem 9% dos cliques desta lista e 24% dos contatos. Em uma planilha ordenada por tráfego, ela fica embaixo de três páginas, e quem vê só um formulário antigo pode deixá-lo de fora do site novo.

A lista de funções acompanha o mapa:

| Função | O que fazia no site antigo | Prova de que funciona no novo |
|---|---|---|
| Formulário de orçamento | Avisa o comercial e cria o contato no CRM com o nome da página | Contato de teste no CRM com a página certa |
| Formulário em inglês | O mesmo, com o país do comprador | Contato de teste com o país preenchido |
| Chamado técnico | Pede o número de série e envia para a assistência | Chamado de teste recebido, com o número de série |
| Botão de WhatsApp | Abre a conversa com o nome do produto na mensagem | Mensagem de teste chega com o produto certo |
| Manual em PDF | Abre o arquivo | O endereço antigo devolve o arquivo |
| Evento de lead | Dispara uma vez por formulário enviado | Um teste gera um evento |

## Teste redirecionamentos, renderização, canonical e idiomas

Rode os mesmos testes três vezes: no ambiente de homologação, de novo na homologação depois das correções e no site no ar, no dia da publicação. Anote cada resultado em uma tabela, para que o "já testamos" venha com prova.

**Redirecionamentos.** Cada URL do mapa deve responder com um único redirecionamento permanente e cair exatamente na página planejada. A [documentação do Google sobre redirecionamentos](https://developers.google.com/search/docs/crawling-indexing/301-redirects?hl=pt-br) traz o 301 e o 308 como códigos permanentes e recomenda fazer isso no servidor, porque o Google pode nunca ver um redirecionamento em JavaScript se a renderização falhar. Salve o mapa como `redirects.csv`, com o endereço antigo completo, uma vírgula e o endereço novo completo em cada linha. Depois, rode no terminal:

```bash
while IFS=, read -r old new || [ -n "$old" ]; do
  first=$(curl -s -o /dev/null -w '%{http_code}' "$old")
  read -r last hops final < <(curl -sL -o /dev/null -w '%{http_code} %{num_redirects} %{url_effective}\n' "$old")
  case "$first $last $hops $final" in
    "301 200 1 $new"|"308 200 1 $new") echo "OK $old" ;;
    *) echo "FALHA $old: primeiro $first, final $last, saltos $hops, parou em $final" ;;
  esac
done < <(tr -d '\r' < redirects.csv)
```

O script acusa redirecionamento temporário, cadeia de redirecionamentos, link que termina em erro e destino trocado. Deixe fora do arquivo as URLs que mantêm o endereço ou respondem 410 e confira essas à mão.

**Renderização.** Compare o código-fonte com a página pronta. Texto principal, preços, links e títulos devem estar nos dois. Com o site no ar, a Inspeção de URL do Search Console mostra a página que o Google renderizou.

**Canonical.** Cada página nova deve indicar o próprio endereço final. O guia do Google sobre [URLs duplicadas](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls?hl=pt-br) pede o mesmo endereço em todos os sinais, então canonical, sitemap e links internos precisam combinar com o redirecionamento.

**Versões de idioma.** Cada versão precisa [listar a si mesma e todas as outras, com o endereço completo](https://developers.google.com/search/docs/specialty/international/localized-versions?hl=pt-br), e as páginas precisam apontar uma para a outra. Depois, use o seletor de idioma em uma página de produto e veja se ele abre o mesmo produto. O guia de [SEO para site bilíngue](/pt-br/blog/seo-site-bilingue/) traz a matriz de testes completa.

### Ficha de validação para demonstração (mesma empresa inventada)

| Nº | Teste | Esperado | Homologação, 1ª rodada | Homologação, reteste | No ar, dia da publicação |
|---|---|---|---|---|---|
| 1 | Script de redirecionamentos | OK em todas as linhas redirecionadas | Falha: a linha 3 dá dois saltos | OK | OK |
| 2 | Página removida | A linha 8 responde 410 | OK | OK | OK |
| 3 | Regras de indexação | Homologação com senha; site no ar liberado, sem `noindex` | OK | OK | OK |
| 4 | Renderização | A tabela de custos está no código-fonte | Falha: só carrega depois de um clique | OK | OK |
| 5 | Canonical | Cada página indica a si mesma | Falha: a página em inglês indica a página em português | OK | OK |
| 6 | Idiomas | Português e inglês se listam; o seletor abre o par | OK | OK | OK |
| 7 | Sitemap | Só URLs novas, todas respondendo 200 | OK | OK | OK |
| 8 | Links internos | Nenhum aponta para URL antiga | Falha: 11 links do rodapé vão para páginas `.php` | OK | OK |
| 9 | Formulários e WhatsApp | Funcionam no celular e no computador, nos dois idiomas | Falha: o chamado técnico não envia aviso | OK | OK |
| 10 | Evento de lead | Um evento por formulário enviado | OK | OK | Falha: dispara duas vezes |

**Regra de publicação desta empresa:** os testes 1, 3, 5 e 9 seguram a publicação. Os outros ganham responsável e data.

Rode o teste 3 duas vezes no dia da publicação. Um `noindex` ou um bloqueio no robots.txt esquecido da homologação está na lista de [erros comuns do próprio Google](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=pt-br) e pode tirar o site novo da busca. Tira também das respostas de IA da Busca: o Google diz que a página precisa estar [indexada e apta a aparecer com um snippet](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=pt-br) para ser mostrada ali.

## Acompanhe os defeitos abertos e os sinais da busca

Mantenha duas listas depois da troca. Defeito é algo quebrado que uma pessoa conserta. Sinal da busca é um número que mudou, e você compara antes de agir.

### Registro de defeitos para demonstração (mesma empresa inventada, dezembro de 2026)

| ID | Encontrado em | Página | Defeito | Quem é afetado | Situação |
|---|---|---|---|---|---|
| D-01 | 2/12, teste 10 no ar | Todos os formulários | O evento de lead dispara duas vezes | O relatório mostra o dobro de contatos | Corrigido em 2/12, retestado |
| D-02 | 4/12, log do servidor | `/catalogo.pdf` | Erro 404; ficou fora do inventário e tem link em 3 sites | Quem vem de sites do setor | Redirecionado em 4/12 |
| D-03 | 9/12, Inspeção de URL | `/guias/custo-montar-cafeteria/` | O Google ainda mostra a URL antiga como canonical | Ninguém por enquanto: o redirecionamento funciona | Em observação, rever em 16/12 |

O D-02 explica por que vale ler os erros 404 todos os dias na primeira semana. O inventário deixou passar um arquivo, e o log do servidor achou.

Para os números da busca, use a mesma base que você salvou antes da troca:

| O que você vê | O que costuma ser | O que fazer |
|---|---|---|
| URLs antigas saem do índice e as novas entram | A mudança está sendo processada | Seguir em frente e comparar toda semana |
| Um tipo de página cai e o resto se mantém | Problema no template | Conferir canonical, indexação e texto renderizado desse template |
| Os cliques se mantêm e os contatos caem | Formulário, WhatsApp ou evento quebrado | Refazer os testes 9 e 10 no mesmo dia |
| Buscas pelo nome da empresa se mantêm e buscas por produto caem | A página de produto perdeu conteúdo ou links, ou deixou de responder à busca | Comparar a página antiga e a nova lado a lado |
| Tudo cai no mesmo dia | Medição, indexação ou erro do servidor | Refazer primeiro os testes 1, 3 e 10 |

Confira todo dia na primeira semana, toda semana por dois meses e todo mês até completar um ano. O guia do Google diz que a maioria das páginas de um site de médio porte [muda em algumas semanas](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes?hl=pt-br), e que sites maiores demoram mais. A troca de domínio pede mais uma conferência. Em outubro de 2026, ao responder ao dono de um site cuja mudança deu errado depois de quatro meses, John Mueller, do Google, recomendou configurar a Alteração de Endereço [nas versões com e sem www](https://www.searchenginejournal.com/google-says-why-site-migrations-can-exceed-4-months/592757/).

Mantenha os redirecionamentos por pelo menos um ano, como recomenda o guia do Google, e por mais tempo se links antigos ainda trazem gente. Quando o registro de defeitos estiver vazio, o guia para [escolher a próxima correção no Search Console](/pt-br/blog/prioridades-search-console/) mostra por onde continuar.

**Se você é uma agência e vai publicar o site de um cliente,** anexe o mapa de URLs, a ficha de validação e o registro de defeitos ao projeto antes do aceite. Quando o cliente perguntar, no terceiro mês, por que uma página caiu, vocês dois abrem o mesmo arquivo.

## Perguntas frequentes

**Como migrar um site sem perder SEO?**
Liste toda URL que traz cliques, contatos ou links. Dê a cada uma uma página nova que faça o mesmo trabalho e ligue as duas com um redirecionamento permanente. Teste redirecionamentos, renderização, canonical, idiomas e formulários antes de publicar, e registre os defeitos todos os dias na primeira semana. As posições ainda podem oscilar por algumas semanas enquanto o Google processa a mudança.

**Trocar de plataforma prejudica o SEO?**
Pode prejudicar quando URLs, conteúdo, links ou velocidade mudam junto. No estudo com 982 sites citado acima, 48,1% dos que trocaram de plataforma caíram mais de 10% nos três primeiros meses. Se a plataforma nova permite manter as URLs atuais, mantenha.

**Quanto tempo leva para o Google reconhecer o site novo?**
O Google fala em algumas semanas para a maioria das páginas de um site de médio porte. Entre os sites do estudo que se recuperaram de uma queda, a mediana foi de quatro meses.

**Redirecionamento 301 perde força no Google?**
Não. O guia do Google diz que o 301 e os outros redirecionamentos permanentes não causam perda de PageRank. A lista de erros comuns do guia cita redirecionamento para o lugar errado, `noindex` esquecido e sitemap desatualizado. Teste esses três primeiro.

**Posso redirecionar todas as páginas antigas para a home?**
O Google orienta a não fazer isso. O visitante perde a página que queria, e o Google encontra um destino irrelevante. Redirecione para a página que faz o mesmo trabalho e responda 404 ou 410 quando ela não existir.

**Qual é a melhor época para trocar o site?**
Escolha um período de menos visitas e um dia em que quem conserta esteja trabalhando. Deixe alguns dias úteis livres depois da troca, longe de feriado, Black Friday ou campanha.

## Próximo passo

Vai trocar de site? [Envie para a ADM o endereço atual](/pt-br/contato/), o que vai mudar e a data prevista, e peça uma revisão do mapa de URLs antes de publicar. O [serviço de SEO técnico](/pt-br/servicos/technical-seo/) cobre redirecionamentos, canonical, indexação e logs do servidor. Se você também precisa do site novo, veja [sites e landing pages](/pt-br/servicos/web-development/): na migração, os redirecionamentos, os testes e o monitoramento já fazem parte do trabalho.
