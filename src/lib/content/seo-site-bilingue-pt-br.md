---
title: "SEO para site bilíngue de empresas em inglês e português"
meta_title: "SEO para site bilíngue: hreflang em português e inglês"
meta_description: "SEO para site bilíngue em português e inglês: como montar pares de páginas, hreflang recíproco e canonical para o comprador do Brasil e dos EUA."
published: "2026-12-12"
updated: "2026-12-12"
---

# SEO para site bilíngue de empresas em inglês e português

**Autor:** Andrew Philip Weilbacher, fundador da Advanced Digital Marketing LTDA.

## Resumo

Um site bilíngue, em português e inglês, leva cada comprador para a versão certa quando cada par de páginas atende à mesma tarefa, as duas páginas se citam no hreflang, cada uma tem o próprio canonical e o seletor de idioma abre a página equivalente. Os erros mais comuns são juntar páginas de tarefas diferentes, redirecionar pelo idioma do navegador e mandar o seletor para a home. Antes de criar a versão em inglês, pesquise como o comprador americano busca aquilo.

## Principais pontos

- Faça o par de páginas pela tarefa do comprador. Um botão "English" que abre uma página em português continua sendo uma página em português.
- Cada versão lista a si mesma e todas as outras. O Google ignora as anotações quando duas páginas não apontam uma para a outra.
- Cada idioma tem o próprio canonical.
- Coloque um link para a página equivalente e deixe o visitante escolher, sem redirecionamento automático.
- Pesquise as buscas de cada mercado no idioma nativo e separe estimativas de ferramenta dos dados do Search Console.
- Teste cada par com uma matriz antes de publicar.

## Definir as páginas equivalentes e a tarefa de cada mercado

Comece por um inventário: cada URL com a tarefa que ela resolve, como "pedir orçamento de embalagem para exportação". Duas páginas são equivalentes quando o comprador brasileiro e o americano chegam com a mesma tarefa e saem com o mesmo próximo passo. Exemplos e moeda podem mudar.

Três situações quebram o par:

1. **Tradução só do rótulo.** O menu em inglês diz "Services" e o link abre a página em português.
2. **Páginas de um mercado só.** Uma página sobre emissão de nota fiscal não tem tarefa equivalente para o comprador americano. Fica só em português, sem hreflang.
3. **Tradução pela metade.** O [guia do Google sobre versões localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions) só trata versões localizadas como duplicadas quando o conteúdo principal continua sem tradução. Um template em inglês com o corpo do texto em português é esse caso.

O [guia do Google para sites multirregionais e multilíngues](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) considera subdiretórios, como example.com/en/, fáceis de configurar e de manter, não recomenda parâmetros de URL para idioma e pede um idioma por página, no conteúdo e na navegação.

A empresa é uma só nos dois idiomas. Coloque os [dados estruturados de Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) na home ou na página "Sobre" e faça o taxID corresponder ao país do endereço: o CNPJ junto com o endereço no Brasil.

## Testar a navegação entre idiomas e o canonical de cada página

O seletor de idioma de uma página de serviço em português deve abrir a versão em inglês desse serviço. Se ele leva para a home, o comprador de fora precisa procurar a página de novo.

Não redirecione pelo idioma do navegador. O [guia do Google para sites multilíngues](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) avisa que redirecionamentos baseados em palpite sobre o idioma podem impedir que usuários e mecanismos de busca vejam todas as versões do site. Mostre as duas versões e ligue uma à outra.

Cada versão declara a si mesma como canonical. Se a página em inglês aponta o canonical para a página em português, você diz ao Google que ela é uma cópia. O Search Console atribui a maior parte dos dados à URL canônica, como explica a [documentação do relatório de Desempenho](https://support.google.com/webmasters/answer/17011259), e a versão em inglês some dos seus relatórios.

## Verificar as anotações hreflang recíprocas

O hreflang informa ao Google qual URL atende cada idioma e região. O [guia de versões localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions) define estas regras:

- Cada versão lista a si mesma e todas as outras. Se duas páginas não apontam uma para a outra, o Google ignora as tags.
- O código usa o idioma no padrão ISO 639-1 e, se quiser, a região no padrão ISO 3166-1 Alfa-2. pt-BR e en-US são válidos. Só o código do país, como "br", é inválido.
- O x-default atende quem usa um idioma de navegador que não corresponde a nenhuma das suas versões.
- Tags link no HTML, cabeçalhos HTTP e sitemap funcionam da mesma forma. Escolha um método para o site inteiro e mantenha uma fonte só.

O guia afirma que o Google não usa o hreflang nem o atributo lang do HTML para detectar o idioma de uma página; o [guia de sites multilíngues](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) explica que ele lê o texto visível. Uma pasta /en/ com texto em português continua sendo uma página em português. Corrija a tradução antes das tags.

## Comparar buscas e contatos de cada mercado

Compare cada par no Search Console pela dimensão Páginas, uma URL por vez. As [notas do Google sobre discrepâncias no relatório de Desempenho](https://support.google.com/webmasters/answer/17010575) trazem os limites: a tabela mostra no máximo 1.000 linhas, consultas anonimizadas ficam fora da tabela mas entram nos totais do gráfico, e os dados costumam aparecer em 2 a 3 dias. As datas seguem o horário do Pacífico, então ajuste a janela quando cruzar com contatos recebidos no horário de Brasília.

Compare também os contatos. No Google Analytics 4, o [relatório de aquisição de leads](https://support.google.com/analytics/answer/16376749) conta novos leads pelo evento generate_lead, leads qualificados por qualify_lead e leads convertidos por close_convert_lead. Inclua o idioma da página como parâmetro para comparar as duas versões. O [guia de qualidade de leads da WordStream](https://www.wordstream.com/blog/lead-quality) lembra que envio de formulário sozinho já não basta e que uma pergunta como faixa de orçamento filtra quem não tem perfil.

## Pesquisar a intenção de busca nos EUA e no Brasil

Uma lista traduzida do português mostra como a sua empresa fala, e o americano pode digitar outra coisa. Pesquise cada mercado no próprio idioma:

- **Compare as buscas escritas por nativos.** Escreva as buscas americanas como um americano digita e coloque ao lado da lista brasileira. Alguns pares não têm equivalente.
- **Separe estimativas de ferramentas dos resultados reais.** Volume de ferramenta é estimativa; impressões do Search Console vêm das suas páginas. Deixe a lacuna vazia quando não houver dado.
- **Adapte exemplos e expectativas de conversão.** O comprador brasileiro costuma esperar proposta em R$, nota fiscal e um contato por WhatsApp. O comprador americano costuma esperar preço em dólar, prazo de entrega nos EUA e um formulário ou agendamento.
- **Decida se a página equivalente faz sentido.** Quando a tarefa não existe no outro mercado, mantenha a página em um idioma só e fora do conjunto de hreflang.

### Demonstração: comparação de buscas EUA x Brasil (buscas ilustrativas, não são dados de clientes)

Não coletamos volume de busca para estas consultas. As linhas ficam na tabela para a lacuna continuar visível.

| Busca nos EUA (inglês) | Busca no Brasil (português) | Intenção | O que a pessoa quer encontrar na página | Volume de busca / dados |
|---|---|---|---|---|
| bilingual website seo | seo site bilíngue | Implementação | Como estruturar e ligar as duas versões de idioma | Nenhum dado coletado |
| hreflang english portuguese | hreflang português e inglês | Implementação | Códigos pt-BR e en-US válidos e como testar | Nenhum dado coletado |
| specialty coffee supplier brazil | fornecedor de café especial | Comercial | EUA: amostras, prazo de embarque, condições de exportação. Brasil: preço em R$, frete, nota fiscal | Nenhum dado coletado |
| nearshore software team brazil | Sem par natural em português (tarefa só dos EUA) | Comercial | Modelo de equipe, fluência em inglês, sobreposição de horário | Nenhum dado coletado |
| custom software development company | empresa de desenvolvimento de software sob medida | Comercial | EUA: provas de entrega, contrato em dólar, fuso horário. Brasil: proposta em R$, referências locais | Nenhum dado coletado |

## Demonstração: matriz de testes de rotas e páginas alternativas (URLs ilustrativas, não são dados de clientes)

Rode a matriz antes de publicar e depois de cada mudança de tema, plugin ou CMS. O par de exemplo é https://example.com/servicos/embalagem-exportacao/ e https://example.com/en/services/export-packaging/. Preencha "Resultado" com o que aparecer no código-fonte, na resposta HTTP e no seletor.

| Verificação | Esperado | Resultado | Passou |
|---|---|---|---|
| Página em PT lista a si mesma e a alternativa em EN | pt-BR para a URL em PT e en-US para a URL em EN | (registre o seu resultado) | (sim / não) |
| Página em EN devolve o link | EN lista a si mesma (en-US) e a PT (pt-BR) | (registre o seu resultado) | (sim / não) |
| Destino do x-default | A mesma versão (EN ou página de escolha de idioma) nas duas páginas | (registre o seu resultado) | (sim / não) |
| Seletor de idioma em PT | Abre a página equivalente em EN, não a home /en/ | (registre o seu resultado) | (sim / não) |
| Seletor de idioma em EN | Abre a página equivalente em PT, não a home | (registre o seu resultado) | (sim / não) |
| Sem redirecionamento pelo idioma do navegador | A URL em PT acessada com navegador em inglês mostra a página em PT | (registre o seu resultado) | (sim / não) |
| Canonical em cada idioma | O canonical de cada página aponta para ela mesma | (registre o seu resultado) | (sim / não) |
| Sitemap | As duas URLs no sitemap, respondendo 200 | (registre o seu resultado) | (sim / não) |
| Um idioma por página | Corpo e navegação em PT só em português, e em EN só em inglês | (registre o seu resultado) | (sim / não) |
| Páginas de um mercado só | Nenhum par de hreflang em páginas sem equivalente | (registre o seu resultado) | (sim / não) |

## Perguntas frequentes

**Preciso de hreflang se as páginas em português e em inglês já estão em pastas diferentes?**
Sim. As pastas ajudam o visitante, mas o Google precisa do hreflang para saber quais páginas são alternativas.

**O canonical da página em inglês deve apontar para a página em português?**
Não. Um canonical entre idiomas marca a página traduzida como cópia, e o Search Console atribui a maior parte dos dados dela à outra URL.

**Para onde o x-default deve apontar?**
Para a versão que o visitante deve ver quando o idioma do navegador não corresponde a nenhuma das suas, em geral a versão em inglês ou uma página de escolha de idioma.

**Posso redirecionar automaticamente o visitante americano para a versão em inglês?**
Não é o recomendado. O Google desaconselha redirecionamentos por palpite de idioma, porque eles podem impedir que usuários e mecanismos de busca vejam todas as versões. Coloque um link para a página equivalente.

**Toda página em português precisa de uma versão em inglês?**
Não. Crie a versão em inglês quando o comprador de fora tem a mesma tarefa. Páginas sem equivalente ficam fora do conjunto de hreflang.

## Próximo passo

Envie pela nossa [página de contato](/pt-br/contato/) as URLs de uma página em português e da versão em inglês e peça uma revisão de rotas, hreflang e canonical. O nosso [serviço de SEO técnico](/pt-br/servicos/technical-seo/) explica como verificamos canonical, redirecionamentos, links internos e sitemap.
