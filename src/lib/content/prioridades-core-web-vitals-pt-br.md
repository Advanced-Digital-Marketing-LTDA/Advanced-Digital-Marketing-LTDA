---
title: "Como melhorar os Core Web Vitals: o que corrigir primeiro"
meta_title: "Core Web Vitals: como melhorar e o que corrigir primeiro"
meta_description: "Veja como melhorar os Core Web Vitals sem desperdiçar horas de desenvolvimento: leia os dados de campo, ache o template afetado e calcule o custo da correção."
published: "2026-12-26"
updated: "2026-12-26"
---

# Como melhorar os Core Web Vitals: o que corrigir primeiro

**Autor:** Andrew Philip Weilbacher, fundador e operador da Advanced Digital Marketing LTDA, com 14 anos de experiência em desenvolvimento de MarTech, marketing digital e automação.

## Resumo

Para melhorar os Core Web Vitals sem desperdiçar horas de desenvolvimento, priorize uma correção antes de outras tarefas de SEO quando três condições aparecem juntas: usuários reais (e não só um teste de laboratório) sentem o problema, ele está em um template que gera leads ou vendas, e a correção custa menos do que a próxima melhor tarefa de SEO. Comece pelos dados de campo do Chrome UX Report (CrUX), que aparecem no Google Search Console e no PageSpeed Insights. Use o teste de laboratório só para reproduzir e investigar o que os dados de campo mostraram. Em seguida, descubra qual parte da página está lenta e estime quem precisa corrigir e quanto trabalho isso dá. Depois da publicação, confira o desempenho e o resultado comercial como dois resultados separados. A planilha de triagem demonstrativa mais abaixo mostra a decisão inteira, e você pode copiá-la.

## Principais pontos

- Dados de campo mostram o que usuários reais do Chrome enfrentaram. Um teste de laboratório mostra o que um único aparelho simulado viu uma vez. Priorize pelo campo e investigue no laboratório.
- O Search Console agrupa URLs parecidas, então um grupo reprovado costuma apontar para um template, e não para uma página só.
- Um template lento que gera pedidos de orçamento vem antes de um template lento que não gera negócio.
- Quebre a métrica lenta em partes antes de estimar a correção. Um servidor lento e uma imagem de destaque pesada pedem profissionais diferentes.
- Acompanhe a recuperação da métrica e o impacto em leads ou vendas separadamente. Um pode mudar sem o outro.

## Dados de campo ou teste de laboratório: qual deve definir a prioridade?

Deixe o campo definir a prioridade e use o laboratório para investigar. Os Core Web Vitals são três medidas da experiência real do usuário: Largest Contentful Paint (LCP), para carregamento; Interaction to Next Paint (INP), para resposta a cliques e toques; e Cumulative Layout Shift (CLS), para estabilidade visual. Uma página é aprovada quando, no percentil 75 das visitas, o LCP fica em até 2,5 segundos, o INP em até 200 milissegundos e o CLS em até 0,1. Uma [análise do HTTP Archive com dados de outubro de 2026](https://discuss.httparchive.org/t/core-web-vitals-by-e-commerce-platform-october-2026-1-59m-stores-with-the-sql/3201) aplica essa mesma regra a 1,56 milhão de lojas virtuais.

Os dois tipos de dado respondem a perguntas diferentes:

| | Dados de campo (CrUX) | Teste de laboratório (Lighthouse, DevTools) |
|---|---|---|
| O que mede | Usuários reais do Chrome ao longo do tempo | Um carregamento simulado, em um aparelho e uma rede |
| Onde aparece | Relatório de Core Web Vitals do Search Console e seção de usuários reais do PageSpeed Insights | Diagnóstico do PageSpeed Insights e painel Performance do Chrome DevTools |
| Melhor uso | Decidir se o problema é real e quantos visitantes ele atinge | Reproduzir o problema e achar a causa |
| Limite principal | Precisa de tráfego suficiente; páginas com pouca visita podem ficar sem dados | Pode aprovar ou reprovar onde os usuários reais têm o resultado oposto |

Se o teste de laboratório mostra nota vermelha, mas o campo está verde, os usuários reais estão bem na maior parte do tempo e a correção pode esperar outras tarefas de SEO. Se o campo está vermelho, o problema é real, mesmo que a página abra rápido no seu notebook com fibra.

Passar nas três métricas ainda não é garantido. As [notas de versão do Chrome UX Report](https://developer.chrome.com/docs/crux/release-notes) mostram que 57,5% das origens foram aprovadas nas três métricas em novembro de 2026, e o LCP foi o ponto mais fraco, com 70,1% das origens aprovadas.

Se o seu site é uma aplicação de página única (SPA), confira quais números você está lendo. Desde a versão de setembro de 2026, o CrUX também publica versões experimentais das métricas que contam as trocas de rota dentro da aplicação ("soft navigations"), e o Google planeja incluí-las a partir de maio de 2027. [Harry Roberts recomenda](https://csswizardry.com/2026/10/web-perf-wednesday-013-crux-adds-soft-navigation-core-web-vitals/) manter as duas séries separadas nos painéis, porque elas medem visitas diferentes. A visualização Live Metrics do Chrome DevTools [também passou a capturar os Core Web Vitals de soft navigations no Chrome 152](https://developer.chrome.com/blog/new-in-devtools-152), o que permite reproduzir problemas de rota no seu computador.

Se o seu site tem pouco tráfego para entrar no CrUX, o Search Console e o PageSpeed Insights não vão mostrar dados de campo. Trate o resultado de laboratório como pista, e não como veredito, e considere coletar seus próprios dados de usuários reais antes de investir horas de desenvolvimento.

## Como identificar o template afetado e quem está do outro lado

Abra cada grupo reprovado no Search Console, confirme qual template as URLs compartilham e veja o que esse template faz pelo faturamento. O [relatório de Core Web Vitals do Search Console](https://support.google.com/webmasters/answer/9205520?hl=pt-BR) agrupa URLs que oferecem uma experiência parecida, e cada grupo recebe o status da sua métrica mais lenta naquele tipo de aparelho. Na prática, um grupo reprovado quase sempre corresponde a um template: todas as páginas de produto, todos os posts do blog ou todas as páginas de cidade.

Para cada grupo reprovado, anote quatro informações:

1. **Template:** qual layout as URLs compartilham. Abra três ou quatro exemplos para confirmar.
2. **Aparelho:** celular, computador ou os dois. O Search Console mostra os dados de celular e de computador separados.
3. **Métrica reprovada:** LCP, INP ou CLS. Corrija uma métrica por vez.
4. **Papel comercial:** o que o template faz pelo faturamento. Confira na ferramenta de análise e no CRM quantos leads, pedidos de orçamento ou vendas começam nessas páginas.

O papel comercial define a ordem. Um template de blog que reprova no LCP no celular, mas não gera contatos, pode esperar. Uma página de orçamento que reprova no INP, em que o visitante toca no formulário ou no botão de WhatsApp e a tela demora a responder, vem primeiro, porque o atraso está justamente na etapa que gera o lead.

A plataforma também pesa. Nos dados do HTTP Archive de outubro de 2026, 82,3% das lojas em Shopify foram aprovadas no celular, contra 45,3% das lojas em WooCommerce. O autor da análise deixa claro que a comparação é descritiva e que lojas que trocam de plataforma costumam refazer tema, imagens e aplicativos ao mesmo tempo. Mesmo assim, se a fraqueza do seu template vem da plataforma ou do tema, a correção pode ser uma troca de tema, e não um ajuste pontual no código, e isso muda o custo.

## Como encontrar o gargalo e estimar o custo da correção

Quebre a métrica reprovada em partes antes de alguém estimar o trabalho. Cada parte aponta para um responsável diferente.

**LCP.** A [documentação de métricas do CrUX](https://developer.chrome.com/docs/crux/methodology/metrics) divide o LCP de imagem em quatro partes, no percentil 75: tempo até o primeiro byte, atraso para começar a carregar o recurso, duração do carregamento do recurso e atraso de renderização do elemento. A soma das partes não bate exatamente com o LCP total, mas mostra para onde o tempo vai:

- Tempo até o primeiro byte alto aponta para hospedagem, cache ou código do servidor.
- Atraso alto para começar a carregar costuma significar que o navegador descobre a imagem principal tarde, por exemplo porque um script ou um carrossel a insere na página.
- Duração de carregamento alta aponta para um arquivo de imagem pesado demais.
- Atraso de renderização alto aponta para scripts, estilos ou fontes que bloqueiam a exibição.

O CrUX também informa se o elemento de LCP é texto ou imagem, o que indica se você deve começar pelo servidor ou pelo tratamento das imagens.

**INP.** Grave uma interação no painel Performance do DevTools com o perfil de celular limitado e veja o que roda depois do toque. Em sites de pequenas empresas, as causas frequentes são widgets de chat e de WhatsApp, contêineres do gerenciador de tags carregando muitas tags e scripts de construtores de página.

**CLS.** Procure imagens e incorporações sem dimensões definidas, banners ou avisos de cookies que empurram o conteúdo depois do carregamento e fontes da web que trocam tarde.

Depois, estime o custo. Uma estimativa aproximada basta para comparar a correção com outras tarefas de SEO:

| Gargalo | Responsável usual | Tamanho típico | Risco |
|---|---|---|---|
| Imagem de destaque pesada | Editor de conteúdo ou desenvolvedor | Pequeno: redimensionar, comprimir, definir dimensões | Baixo |
| Imagem de LCP descoberta tarde | Desenvolvedor | Pequeno a médio: mudar como o template carrega a imagem | Baixo |
| Resposta lenta do servidor | Desenvolvedor ou empresa de hospedagem | Médio a grande: cache, hospedagem ou código | Médio |
| Scripts de terceiros pesados | Marketing e desenvolvimento juntos | Médio: remover, adiar ou trocar tags | Médio, porque a mensuração pode quebrar |
| Peso do tema ou do construtor de páginas | Desenvolvedor ou fornecedor da plataforma | Grande: refazer o template ou trocar o tema | Alto |

Uma correção pequena e de baixo risco em um template que gera receita vai primeiro. Uma reconstrução grande em um template sem papel comercial vai para a fila, atrás de conteúdo, indexação ou links internos.

### Planilha de triagem demonstrativa (valores ilustrativos, não são dados de clientes)

Esta planilha mostra como a decisão se forma para uma empresa de serviços fictícia. Os templates, valores e estimativas foram inventados para a demonstração.

| Template | Aparelho | Campo p75 (CrUX) | Laboratório | Papel comercial | Gargalo encontrado na análise | Tamanho da correção | Decisão |
|---|---|---|---|---|---|---|---|
| Página de orçamento | Celular | INP 340 ms (reprovado) | INP não medido em teste de carregamento | Origem da maioria dos contatos | Script do botão de WhatsApp roda a cada toque | Médio: adiar o widget até a página ficar ociosa | Corrigir agora |
| Páginas de serviço | Celular | LCP 3,1 s (reprovado) | LCP 4,0 s | Segunda maior origem de contatos | Imagem de destaque de 1,8 MB inserida por um carrossel | Pequeno: comprimir e carregar direto | Corrigir agora |
| Posts do blog | Celular | LCP 2,7 s (reprovado) | LCP 2,2 s (aprovado) | Poucos contatos | Resposta lenta do servidor em páginas sem cache | Grande: troca de hospedagem | Fila |
| Página inicial | Computador | Tudo aprovado | CLS 0,15 (reprovado) | Visitas de marca | Banner de cookies tardio, só no laboratório | Pequeno | Observar, sem trabalho agora |

O laboratório e o campo discordam em duas linhas. Isso é normal, e é por isso que a coluna de decisão segue os dados de campo.

## Como validar desempenho e resultado comercial separadamente

Valide a correção de Core Web Vitals com duas conferências separadas depois da publicação: a métrica no Search Console e os leads ou vendas do template corrigido.

**Desempenho.** No relatório de Core Web Vitals do Search Console, inicie a validação do problema corrigido. O Search Console acompanha o grupo por 28 dias antes de confirmar a correção. O PageSpeed Insights também usa uma janela móvel de 28 dias, enquanto os dados mensais do CrUX cobrem o mês do calendário, então os números não vão bater no mesmo dia. Espere a janela completa antes de dizer que a correção funcionou ou falhou.

**Resultado comercial.** Compare leads, pedidos de orçamento ou vendas que começam no template corrigido, em um período fechado antes e depois da publicação. Registre tudo o que mudou no mesmo período, como verba de mídia, páginas novas ou sazonalidade (Black Friday, fim de ano, volta às aulas). O guia sobre [como medir SEO por leads qualificados e receita](/pt-br/blog/medir-seo-leads-receita/) mostra como ligar páginas de entrada aos resultados do CRM.

Mantenha os dois resultados separados. A métrica pode se recuperar enquanto os leads ficam parados, e os leads podem subir por motivos que não têm nada a ver com velocidade. Relate os dois e diga qual deles você está atribuindo à correção.

## Perguntas frequentes

**Preciso ser aprovado nos três Core Web Vitals?**
Sim. Uma página ou um grupo de URLs só é aprovado quando, no percentil 75, o LCP fica em até 2,5 segundos, o INP em até 200 milissegundos e o CLS em até 0,1. Corrija primeiro a métrica reprovada no template mais valioso, em vez de buscar nota perfeita em todas as páginas.

**A nota do Lighthouse é a mesma coisa que os Core Web Vitals?**
Não. A nota do Lighthouse vem de um único carregamento simulado em laboratório. Os Core Web Vitals do Search Console vêm de usuários reais do Chrome. Uma página pode tirar nota alta no Lighthouse e reprovar no campo, ou o contrário.

**Meu site não mostra dados de campo. O que eu faço?**
Páginas e sites abaixo do limite de tráfego do CrUX ficam sem dados de campo. Use testes de laboratório para achar problemas óbvios, corrija só os baratos e colete seus próprios dados de usuários reais se precisar de uma resposta firme.

**Devo corrigir Core Web Vitals antes de publicar conteúdo ou resolver problemas de indexação?**
Só quando usuários reais de um template que gera receita são afetados e a correção sai barata perto das outras tarefas de SEO. Caso contrário, páginas que não estão indexadas ou que não respondem à pergunta do cliente costumam merecer o tempo antes.

**Quanto tempo leva para o Search Console mostrar a correção?**
A validação no relatório de Core Web Vitals do Search Console dura 28 dias, porque os dados vêm de uma janela móvel de visitas reais.

## Próximo passo

Quer uma revisão de Core Web Vitals página por página, com as correções em ordem de prioridade? [Comece pela nossa auditoria de SEO técnico](/pt-br/servicos/technical-seo/). Quando a análise aponta para trabalho no template ou na hospedagem, nosso [serviço de desenvolvimento web](/pt-br/servicos/web-development/) faz a correção. Agências que precisam de um parceiro técnico para sites de clientes podem [falar com a gente sobre um projeto em parceria](/pt-br/contato/).
