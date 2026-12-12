---
title: "Seu site recebe visitas, mas poucos leads qualificados"
meta_title: "Site tem visitas mas não vende? Diagnóstico em 4 etapas"
meta_description: "Seu site tem visitas, mas não vende? Confira intenção de busca, página, oferta, formulário e eventos de lead no GA4, e corrija a etapa que perde clientes."
published: "2026-12-14"
updated: "2026-12-14"
---

# Seu site recebe visitas, mas poucos leads qualificados

**Autor:** Andrew Philip Weilbacher, fundador da Advanced Digital Marketing LTDA.

## Resumo

Quando o site tem visitas mas quase não gera contatos bons, o problema está em um de quatro pontos: as visitas vêm de quem não vai comprar, a página não responde ao que a pessoa buscou, a oferta não está clara, ou o caminho de contato deixa passar curioso e trava o cliente certo. Faça o diagnóstico nessa ordem. Classifique as buscas do Search Console por intenção, confira se cada busca de compra cai na página e na oferta certas, teste o formulário e o WhatsApp de ponta a ponta e registre as etapas do lead no Google Analytics 4. Depois corrija a etapa em que os dados mostram a perda.

## Principais pontos

- Comece pelas visitas que vêm de buscas de quem quer contratar ou comprar. O total de visitas esconde esse número.
- Busca de compra caindo em post de blog, ou busca de "como fazer" caindo na página de serviço, é problema de encaixe. Mais tráfego não resolve.
- Registre `generate_lead`, `qualify_lead` e `close_convert_lead` como eventos separados, para que formulário enviado e lead qualificado fiquem em números diferentes.
- Perguntas de qualificação e proteção contra spam filtram contatos fracos antes que cheguem ao comercial.
- Escolha a próxima correção pela primeira etapa em que os números caem, mesmo que você já tivesse outra solução em mente.

## Separe as visitas relevantes do tráfego total

Abra o relatório de Desempenho do Search Console e trabalhe nas tabelas de Consultas e de Páginas. O gráfico principal soma todos os cliques da propriedade, inclusive os de estudantes, candidatos a vaga, concorrentes e quem só quer uma resposta grátis.

Exporte as consultas e marque cada uma com uma intenção:

- **Compra:** serviço mais cidade ou bairro, "preço", "orçamento", "empresa de", "perto de mim", ou um problema descrito do jeito que o cliente fala.
- **Pesquisa:** "como fazer", "o que é", modelos, definições.
- **Marca ou navegação:** o nome da empresa, área do cliente, endereço.
- **Fora do público:** vagas de emprego, outros sentidos da palavra-chave, nomes de concorrentes.

As visitas relevantes são o grupo de compra mais a parte do grupo de pesquisa que a sua oferta atende. É esse número menor que você deve comparar com os leads.

Antes de confiar nos totais, entenda os limites do relatório. O Google omite algumas consultas para proteger a privacidade dos usuários, mas [elas continuam somando nos totais do gráfico](https://support.google.com/webmasters/answer/17011259) se você não aplicar um filtro de consulta. A tabela mostra no máximo 1.000 linhas, e [um filtro de página pode mudar a forma de agregar os dados](https://support.google.com/webmasters/answer/17010575), então "corresponde" mais "não corresponde" pode não fechar com o total. Para ver mais consultas do que a tabela mostra, use a exportação de dados em massa, que também deixa de fora as consultas anônimas. A maior parte dos dados é atribuída à URL canônica, e as datas seguem o horário do Pacífico: alinhe o período do Google Analytics 4 antes de comparar.

## Confira o encaixe entre busca, página e oferta

Para cada busca de compra, anote a página que recebe o clique, o que ela promete na primeira tela e qual próximo passo ela pede.

Depois avalie o encaixe:

1. **Busca e página.** A página responde exatamente àquela necessidade? Uma busca por preço de serviço que cai na página "quem somos", ou num post antigo do blog, está no lugar errado.
2. **Página e oferta.** A página diz para quem é o serviço, o que você entrega e o que acontece depois do contato? Se a pessoa não consegue saber se você atende o caso dela, ela vai embora.
3. **Oferta e próximo passo.** O botão combina com o momento de quem chegou? Busca de compra pede orçamento ou conversa direta. Busca de pesquisa às vezes só justifica um guia ou um checklist.

O desencontro acontece nos dois sentidos: página de serviço aparecendo para buscas de "o que é", ou post de blog aparecendo para buscas de compra com só um cadastro na newsletter. Nos dois casos, você vê tráfego no gráfico e nada no CRM.

## Teste o caminho de contato e a qualificação

Envie os seus próprios formulários. Faça isso no celular e no computador, a partir das páginas onde as buscas de compra chegam. Confira cada etapa: a mensagem de confirmação, o e-mail de aviso, o registro no CRM e o evento no Google Analytics 4. Aviso que não chega, erro de validação que não aparece na tela e formulário que só falha no celular custam leads, e uma rodada de envios de teste já mostra essas falhas.

Se o seu principal canal é o botão de WhatsApp, teste também esse caminho: o link precisa abrir o número certo, com uma mensagem inicial que diga de qual página a pessoa veio, e quem atende precisa registrar o contato. O clique mostra interesse; o lead só existe quando a conversa acontece e fica registrada.

Depois, revise o que você está chamando de lead. Segundo o guia da WordStream sobre qualidade de leads, rastrear só visualizações, cliques em botão ou envios de formulário [já não basta](https://www.wordstream.com/blog/lead-quality). O Google Analytics 4 tem um [relatório de aquisição de leads](https://support.google.com/analytics/answer/16376749) alimentado pelos eventos recomendados de geração de leads:

- `generate_lead`: a pessoa enviou um formulário ou pedido. O GA4 conta os usuários únicos com esse evento como novos leads.
- `qualify_lead`: a sua equipe decidiu que o lead tem perfil. O GA4 mostra esses como leads qualificados.
- `close_convert_lead`: o lead virou cliente. O GA4 mostra esses como leads convertidos.

Só com `generate_lead`, todo spam conta como sucesso. O CRM ou o processo comercial precisa enviar `qualify_lead` e `close_convert_lead`, porque o site não enxerga quais contatos viraram venda. Se você anuncia no Google Ads, essas etapas do CRM podem voltar para a plataforma como conversões offline.

Por fim, olhe o formulário. Perguntas como faixa de orçamento, prazo ou região atendida filtram quem não tem perfil. Nas palavras da WordStream, [um pouco de atrito pode ser um filtro muito eficaz](https://www.wordstream.com/blog/lead-quality). Proteja o formulário de robôs com reCAPTCHA ou com um campo honeypot, para que envios automáticos não inflem o `generate_lead`.

## Escolha a próxima ação com base em evidências

Com intenções marcadas, notas de encaixe e eventos de lead funcionando, corrija primeiro a etapa em que os números começam a cair.

| O que os dados mostram | Gargalo provável | Próxima ação |
|---|---|---|
| A maioria dos cliques vem de buscas de pesquisa ou fora do público | Intenção de busca | Criar ou fortalecer páginas para buscas de compra; ajustar títulos e links internos para elas |
| Buscas de compra caem na página errada | Encaixe entre busca e página | Levar a busca para a página certa: juntar páginas que se sobrepõem, corrigir canônicas e links internos |
| Buscas de compra caem na página certa, mas há poucos `generate_lead` | Oferta pouco clara ou atrito na conversão | Reescrever a primeira tela dizendo quem você atende e o que acontece depois; encurtar ou consertar o formulário |
| Muitos `generate_lead`, poucos `qualify_lead` | Qualidade do lead | Incluir perguntas de qualificação e proteção contra spam; revisar quais buscas alimentam o formulário |
| Bom volume de `qualify_lead`, poucos `close_convert_lead` | Processo comercial | Revisar tempo de resposta e abordagem de vendas. Essa correção fica fora do SEO |
| Eventos ausentes ou pouco confiáveis | Mensuração | Corrigir o rastreamento antes de mexer nas páginas, senão você não vai saber se a mudança funcionou |

Mude uma etapa por vez e dê tempo para os dados chegarem. Segundo o Google, os dados do Search Console [costumam ficar disponíveis em 2 a 3 dias](https://support.google.com/webmasters/answer/17010575). Já o `close_convert_lead` depende do seu ciclo de vendas.

## Planilha de demonstração (valores ilustrativos, não são dados de clientes)

Uma linha por busca de compra. A empresa, as buscas e as páginas foram inventadas para demonstração e não são dados de clientes. Troque tudo pelos dados do seu Search Console e do GA4.

| Busca | Página de destino | Encaixe com a intenção | Formulário ou CTA | Evento no GA4 | O que corrigir |
|---|---|---|---|---|---|
| energia solar para empresa preço [cidade] | /blog/vantagens-energia-solar/ | Fraco: post informativo para busca de compra | Cadastro na newsletter | Nenhum | Linkar o post para a página do serviço e fazer dela a página-alvo das buscas de preço |
| empresa de energia solar [cidade] | /servicos/energia-solar-empresas/ | Forte | Formulário de orçamento com 9 campos | Só `generate_lead` | Cortar para os campos que o comercial usa; incluir pergunta sobre o valor médio da conta de luz |
| orçamento energia solar comercial | /servicos/energia-solar-empresas/ | Forte | Só botão de WhatsApp | Não rastreado | Registrar o clique como evento provisório; usar mensagem inicial que identifique a página; anotar o contato no CRM |
| como limpar placa solar | /servicos/manutencao/ | Fraco: página de serviço para busca de "faça você mesmo" | Formulário de orçamento | `generate_lead`, muitas vezes spam | Responder a dúvida num guia; colocar honeypot no formulário |
| [nome da empresa] reclame aqui | /quem-somos/ | Parcial | Sem CTA na página | Nenhum | Incluir avaliações e um link de contato na página |
| vagas energia solar [cidade] | /trabalhe-conosco/ | Fora do público de vendas | Envio de currículo | Nenhum | Tirar da análise de leads; nada a corrigir |

Leia as colunas da esquerda para a direita e anote uma única mudança por linha. Várias buscas de compra com "Nenhum" na coluna de evento apontam para encaixe ou atrito. Linhas com `generate_lead` e sem `qualify_lead` apontam para qualidade do lead.

## Perguntas frequentes

**Por que meu site tem visitas mas não vende?**
Confira duas causas primeiro: a maior parte do tráfego vem de buscas sem intenção de compra, ou as buscas de compra caem em páginas sem oferta clara e sem próximo passo. Formulário quebrado ou WhatsApp sem registro também escondem leads que você recebeu.

**Como acompanhar leads qualificados no Google Analytics 4?**
Envie `generate_lead` quando alguém faz um pedido, `qualify_lead` quando a sua equipe aceita o lead e `close_convert_lead` quando ele vira cliente. O relatório de aquisição de leads do GA4 mostra leads novos, qualificados e convertidos a partir desses eventos.

**Colocar mais campos no formulário vai diminuir meus leads?**
Pode diminuir o número de envios, mas perguntas como faixa de orçamento ou prazo filtram quem não tem perfil. Peça só o que o seu comercial usa para decidir.

**Lead ruim é problema de SEO ou de vendas?**
Depende de onde os números caem. Poucos `generate_lead`: olhe intenção, página e formulário. Muitos leads e poucos qualificados: olhe as buscas e a qualificação. Leads qualificados que não fecham: o problema está no comercial.

**Quanto tempo o Search Console leva para mostrar o efeito de uma mudança?**
Os dados costumam aparecer em 2 a 3 dias, mas mudanças em posição e cliques dependem de quando o Google rastreia a página de novo. Avalie em semanas, junto com os eventos de lead.

## Próximo passo

Se a sua planilha apontar para problemas de intenção de busca, de encaixe de página ou de URLs canônicas, veja como a Advanced Digital Marketing LTDA (ADM) trabalha com [SEO técnico](/pt-br/servicos/technical-seo/). Para pedir uma revisão do seu site, [fale com a ADM](/pt-br/contato/) e mande as páginas e buscas que você quer analisar.
