---
title: "Como medir SEO por leads qualificados e receita"
meta_title: "ROI de SEO: como medir por leads qualificados e receita"
meta_description: "ROI de SEO medido por leads qualificados, vendas e margem: defina cada etapa, ligue a página de entrada ao CRM e mostre os limites da atribuição."
published: "2026-12-22"
updated: "2026-12-22"
---

# Como medir SEO por leads qualificados e receita

**Autor:** Andrew Philip Weilbacher, fundador da Advanced Digital Marketing LTDA.

## Resumo

Para medir o ROI de SEO, acompanhe quem chega pela busca orgânica depois do clique: o contato, o lead qualificado, a venda e a margem que essa venda deixa. Escreva o que conta em cada etapa. Guarde a origem orgânica e a página de entrada no registro do lead no CRM e mostre a margem das vendas atribuídas à busca orgânica ao lado do que o SEO custou. Coloque a receita assistida e os leads sem origem conhecida em linhas separadas e leia o resultado como uma faixa, porque a atribuição só distribui crédito e o ciclo de vendas atrasa a resposta.

## Principais pontos

- Defina quatro etapas antes de contar qualquer coisa: contato, lead qualificado, venda e margem bruta.
- Guarde a primeira origem conhecida, a origem mais recente e a página de entrada em todo lead. O site não sabe quais contatos viraram clientes, então o CRM precisa devolver essa informação.
- Calcule o ROI de SEO pela margem bruta, não pelo faturamento: (margem atribuída à busca orgânica menos o custo de SEO) dividido pelo custo de SEO.
- Mantenha receita atribuída, receita assistida e leads sem origem em linhas separadas. Somar tudo conta a mesma venda duas vezes.
- Agrupe os leads pelo mês em que chegaram e releia o grupo conforme as negociações fecham. Um grupo de três meses atrás ainda pode estar sem a maior parte das vendas.

## Defina contato, lead qualificado, venda e margem

A maior parte das discussões sobre ROI de SEO é sobre definição. Combine estas quatro com o comercial e o financeiro e deixe cada uma escrita num lugar que todo mundo veja.

- **Contato.** Alguém pediu alguma coisa: enviou um formulário, agendou uma conversa, fez uma ligação rastreada ou iniciou uma conversa no WhatsApp que ficou registrada com nome e telefone. Conte pessoas, não envios: quem preenche dois formulários é um contato só.
- **Lead qualificado.** Um contato que a sua equipe aceita como perfil certo, por critérios escritos como região atendida, faixa de orçamento, prazo e quem decide a compra. Os critérios não mudam conforme o canal de onde o lead veio.
- **Venda.** Contrato assinado ou primeiro pedido pago, com a data do fechamento.
- **Margem bruta.** O valor da venda menos o custo direto de entregar o que foi vendido. Use o número que o financeiro já reporta, para que o diretor comercial e o contador leiam a mesma coisa.

No WhatsApp, o clique no botão mostra interesse, mas o contato só existe quando a conversa acontece e alguém registra o lead no CRM. Uma mensagem inicial que diga de qual página a pessoa veio ajuda a manter a origem.

O Google Analytics 4 tem [eventos recomendados para cada etapa do lead](https://support.google.com/analytics/answer/9267735): `generate_lead` quando alguém envia um formulário ou informações, `qualify_lead` quando o lead é marcado como dentro dos critérios, `disqualify_lead`, `working_lead`, `close_convert_lead` quando o lead vira cliente e `close_unconvert_lead` quando não vira. O [relatório de aquisição de leads](https://support.google.com/analytics/answer/16376749) conta os usuários únicos com `generate_lead`, `qualify_lead` e `close_convert_lead` como leads novos, qualificados e convertidos. São contagens de usuários, então podem diferir do número de negociações no CRM. Use o CRM como registro de vendas e margem, e o GA4 como registro de como as pessoas chegaram.

## Ligue a página de entrada e a origem aos resultados do CRM

O site enxerga a visita e o formulário. Só o CRM sabe qual lead virou venda. Medir SEO por receita é juntar as duas pontas.

**Guarde a origem quando o lead é criado.** No HubSpot, a [propriedade Original Traffic Source](https://knowledge.hubspot.com/properties/understand-traffic-source-properties) mostra a primeira origem web conhecida do contato, e a Latest Traffic Source mostra a mais recente. Para busca orgânica, os detalhamentos trazem o termo buscado, quando disponível, e o site do buscador. O HubSpot preenche esses valores com cookies de rastreamento, e a mesma página avisa que um bloqueador de anúncios pode bloquear esses cookies e alterar os valores. Seja qual for o seu CRM, inclua no registro do lead a URL da página de entrada da primeira visita, para agrupar as vendas pela página que começou cada uma.

**Devolva o resultado.** Quando o lead é qualificado ou fechado no CRM, registre essa etapa no GA4 também. O [Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4) envia eventos aos servidores do Google Analytics por requisições HTTP e cita conversões offline entre os usos. O Google também diz que ele serve para complementar a tag do site, não para substituí-la, então a visita original continua precisando ser marcada.

**Saiba qual origem cada relatório mostra.** As [dimensões de origem de tráfego do GA4](https://support.google.com/analytics/answer/9756891) definem Pesquisa orgânica como a chegada por links que não são anúncios nos resultados orgânicos, inclusive AI Overviews e AI Mode. A dimensão de primeiro usuário dá crédito ao canal que trouxe o usuário pela primeira vez, a de sessão ao canal que iniciou cada sessão, e o agrupamento padrão por evento usa o modelo de atribuição da propriedade, que por padrão é o baseado em dados. Um mesmo lead pode aparecer como busca orgânica num relatório e como Google Ads em outro. Escolha a dimensão que responde à sua pergunta e diga qual é no relatório.

**Deixe o desconhecido à vista.** Alguns leads vão chegar sem origem: ligação para um número sem rastreamento, conversa de WhatsApp que ninguém registrou com a página de entrada, contato cadastrado à mão, visitante com cookies bloqueados. Dê a eles uma linha própria, "Sem origem". Não distribua esses leads entre os canais na proporção dos conhecidos, porque isso esconde quanto do resultado é palpite. Uma pergunta opcional e aberta, como "Como você conheceu a empresa?", no formulário ou no início do atendimento pelo WhatsApp, ajuda nesses casos, inclusive com quem começou a pesquisa numa resposta de IA. Guarde a resposta numa coluna própria, ao lado da origem rastreada, sem que uma substitua a outra.

## Mostre custos, receita atribuída, receita assistida e o ROI de SEO

**Custos.** Some o que o SEO custou no mesmo período do grupo: horas da agência ou da equipe, produção de conteúdo, desenvolvimento no site e ferramentas. Deixe de fora custos que existiriam sem SEO, como a hospedagem do site que você já mantém.

**Receita atribuída.** Escolha uma regra e mantenha: por exemplo, a venda é da busca orgânica quando ela é a origem original do contato. Os [relatórios de atribuição do HubSpot](https://knowledge.hubspot.com/reports/understand-attribution-reporting) mostram o peso dessa escolha. O modelo de primeira interação dá 100% do crédito à primeira interação, o de última interação dá 100% à última, e os outros dividem. Os relatórios de atribuição de receita incluem só negócios ganhos com pelo menos um contato associado e com valor, data de criação e data de fechamento. No GA4, o [modelo de último clique pago e orgânico](https://support.google.com/analytics/answer/10596866) dá 100% do valor ao último canal clicado antes da conversão, e a atribuição baseada em dados distribui o crédito com os dados da propriedade.

**Receita assistida.** São vendas em que a busca orgânica aparece no caminho, mas a sua regra deu o crédito a outro canal, como um comprador que clicou primeiro num anúncio e depois voltou por um guia do seu site. Mostre essas vendas numa linha separada. Nunca some receita assistida com receita atribuída: a mesma venda contaria uma vez para o Google Ads e outra para o SEO.

**A fórmula do ROI.** Use a margem bruta:

ROI de SEO = (margem bruta atribuída à busca orgânica − custo de SEO) ÷ custo de SEO

O faturamento exagera o retorno sempre que a entrega tem custo real. Se você também anuncia no Google Ads, coloque o custo e a margem dele em outra linha da mesma planilha, para que os dois canais sejam avaliados pelas mesmas definições.

## Revise incerteza, prazo e o que mudar

**Prazo.** Uma venda pode fechar meses depois da primeira visita orgânica. Agrupe os leads pelo mês em que chegaram, formando uma coorte, e releia esse grupo conforme as negociações fecham. Um grupo do trimestre passado com muitos leads qualificados ainda em aberto continua em andamento, então o número baixo de vendas ainda diz pouco. Informe em todo relatório quantos leads qualificados continuam em aberto.

**Incerteza.** Atribuição distribui crédito; não prova que o SEO causou a venda. Parte de quem chegou pela busca orgânica já conhecia a sua marca e encontraria a empresa de qualquer jeito. No relatório de Desempenho do Search Console, separe as [consultas de marca e as sem marca](https://support.google.com/webmasters/answer/17011259) quando o filtro estiver disponível para a sua propriedade, e olhe os leads orgânicos sem marca à parte. Apresente o ROI como uma faixa: o piso sem os leads sem origem, o teto com todas as vendas sem origem contadas como orgânicas. Se a decisão muda entre o piso e o teto, corrija o registro da origem dos leads antes de mudar o plano de SEO.

**O que mudar.** Leia a planilha da esquerda para a direita e aja na primeira etapa que falha:

| O que o grupo mostra | Gargalo provável | Próximo passo |
|---|---|---|
| Poucos contatos orgânicos | Visibilidade na busca ou encaixe da página | Use o Search Console para [escolher a próxima correção técnica ou de página](/pt-br/blog/prioridades-search-console/) |
| Muitos contatos, poucos qualificados | Intenção da busca ou formulário | Veja quais buscas e páginas alimentam o formulário com um [diagnóstico de visitas e qualidade de leads](/pt-br/blog/visitas-sem-leads-qualificados/) |
| Leads qualificados que não fecham | Processo comercial ou oferta | Revise com o comercial o tempo de resposta e a oferta. Essa correção fica fora do SEO |
| Linha "Sem origem" grande | Mensuração | Corrija o registro da origem primeiro, senão o próximo relatório vai ter a mesma lacuna |
| As vendas fecham, mas a margem é baixa | Mix de serviços | Direcione o SEO para as páginas dos serviços de margem maior |

## Demonstração sintética: planilha de grupo de leads orgânicos até a venda

Todos os números abaixo são uma demonstração sintética, criada para mostrar o método. Não são resultados de clientes e não descrevem nenhuma empresa real. Troque tudo pelos dados exportados do seu CRM.

**Definições usadas nesta demonstração.** Grupo: contatos recebidos de 1º de julho a 30 de setembro de 2026. Resultados lidos em 1º de dezembro de 2026. Origem: a origem original do contato. Qualificado: aceito pelo comercial pelos critérios escritos. Venda: contrato assinado. Margem bruta: 40% do faturamento, como o financeiro reporta.

| Linha de origem | Contatos | Qualificados | Vendas | Perdidos | Em aberto | Faturamento | Margem bruta |
|---|---|---|---|---|---|---|---|
| Busca orgânica, páginas de serviço | 60 | 24 | 6 | 5 | 13 | R$ 108.000 | R$ 43.200 |
| Busca orgânica, guias e blog | 40 | 8 | 1 | 3 | 4 | R$ 15.000 | R$ 6.000 |
| Busca orgânica, página de entrada não registrada | 12 | 4 | 1 | 1 | 2 | R$ 18.000 | R$ 7.200 |
| Sem origem (ligações sem rastreamento, WhatsApp sem registro, cadastro manual, cookies bloqueados) | 30 | 12 | 3 | 4 | 5 | R$ 54.000 | R$ 21.600 |
| Todas as outras origens conhecidas | 90 | 30 | 8 | 10 | 12 | R$ 144.000 | R$ 57.600 |
| **Total** | **232** | **78** | **19** | **23** | **36** | **R$ 339.000** | **R$ 135.600** |

**Busca orgânica, atribuída pela origem original.** 8 vendas, R$ 141.000 de faturamento e R$ 56.400 de margem bruta. Custo de SEO no trimestre nesta demonstração: R$ 18.000.

- ROI, piso (sem os leads sem origem): (R$ 56.400 − R$ 18.000) ÷ R$ 18.000 ≈ 2,1, ou 213%.
- ROI, teto (todas as vendas sem origem contadas como orgânicas): (R$ 78.000 − R$ 18.000) ÷ R$ 18.000 ≈ 3,3, ou 333%.

**Receita assistida, à parte.** Nesta demonstração, mais 3 vendas, somando R$ 51.000, tiveram uma visita orgânica no caminho depois de outra origem original. Elas ficam numa linha própria e não entram nos números acima.

**Como ler.** A faixa é larga porque 30 contatos não têm origem, então a primeira correção é registrar a origem nas ligações, nas conversas de WhatsApp e nos cadastros manuais. A linha das páginas de serviço gerou a maior parte da margem atribuída com 60 contatos, enquanto a dos guias gerou uma venda com 40, então os guias que aparecem em buscas de compra devem levar o leitor para a página de serviço correspondente. E 19 dos 36 leads orgânicos qualificados continuam em aberto, então este grupo precisa ser lido de novo em janeiro antes de alguém chamar o número de final.

## Perguntas frequentes

**Como calcular o ROI de SEO?**
Subtraia o custo de SEO da margem bruta das vendas atribuídas à busca orgânica e divida o resultado pelo custo de SEO. Use uma regra de atribuição escrita, mantenha as vendas assistidas numa linha separada e apresente uma faixa quando houver leads sem origem conhecida.

**Por que usar margem bruta e não faturamento?**
O faturamento ignora o custo de entregar o que foi vendido. Dois serviços com o mesmo preço podem deixar margens diferentes, e o SEO que traz o de margem menor vale menos.

**O Google Analytics 4 mostra sozinho a receita do SEO?**
Só se a venda chegar ao GA4. O site enxerga a visita e o formulário; o CRM sabe o resultado. Envie `qualify_lead` e `close_convert_lead` de volta, por exemplo pelo Measurement Protocol, e mantenha o CRM como registro de vendas e margem.

**Qual é a diferença entre receita assistida e receita atribuída?**
Receita atribuída é a que a sua regra de atribuição dá para a busca orgânica. Receita assistida vem de vendas em que a busca orgânica apareceu no caminho, mas a regra deu o crédito a outro canal. Mostre as duas e nunca some uma com a outra.

**E os leads que chegam pelo WhatsApp?**
Conte como contato a conversa registrada no CRM, não o clique no botão. Use uma mensagem inicial que identifique a página de entrada e peça a quem atende para registrar a origem. As conversas sem esse registro vão para a linha "Sem origem".

**Quanto tempo esperar antes de avaliar a receita do SEO?**
Pelo menos o tempo do seu ciclo de vendas depois que o grupo fecha. Agrupe os leads pelo mês de chegada e releia cada grupo até restarem poucos leads qualificados em aberto.

## Próximo passo

Se o seu grupo mostra poucos contatos orgânicos, ou contatos que começam nas páginas erradas, o [serviço de SEO técnico](/pt-br/servicos/technical-seo/) da Advanced Digital Marketing LTDA (ADM) cuida de rastreamento pelo Google, indexação e canônicas, do diagnóstico à validação, e a proposta já diz quais dados existem, inclusive resultados comerciais, e os limites de cada um. [Fale com a ADM](/pt-br/contato/) e mande o endereço do site, o CRM que você usa e o período que quer medir.
