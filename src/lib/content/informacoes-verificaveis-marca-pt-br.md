---
title: "Como tornar verificáveis as informações da sua empresa"
meta_title: "IA com informações erradas da empresa: como corrigir"
meta_description: "IA mostrando informações erradas da sua empresa? Defina os fatos oficiais, alinhe os perfis, confira fontes externas e registre cada divergência até corrigir."
published: "2026-12-13"
updated: "2026-12-13"
---

# Como tornar verificáveis as informações da sua empresa

**Autor:** Andrew Philip Weilbacher, fundador da Advanced Digital Marketing LTDA.

## Resumo

Quando o Google ou um assistente de IA mostra informações erradas sobre a sua empresa, a correção começa nas fontes. Uma informação é verificável quando qualquer pessoa, buscador ou IA encontra o mesmo valor em uma fonte oficial e consegue confirmá-lo em fontes que você não controla. O caminho é isolar o fato exato que está errado, publicar a versão oficial em uma página-base do site, alinhar os perfis que você administra e checar as respostas de novo em datas definidas. Este guia mostra o processo com a ficha de fatos da própria Advanced Digital Marketing LTDA (ADM) e um modelo de registro de divergências.

## Principais pontos

- Trabalhe um fato por vez (nome empresarial, CNPJ, cidade, fundador, serviços), porque cada um tem fonte e correção próprias.
- Escolha uma página-base para a empresa e outra para a pessoa (em geral, a página Sobre) e trate essas páginas como a versão oficial.
- Dados estruturados de Organization ajudam o Google a entender detalhes administrativos e a diferenciar sua empresa de outras, mas não garantem nenhuma exibição.
- Os perfis que você controla devem repetir os mesmos valores da página-base, em todas as línguas do site.
- Fontes independentes só mudam quando o responsável aceita a correção. Registre o que você pediu, quando pediu e o que aconteceu.
- Volte às mesmas perguntas em datas definidas e documente o que continua errado.

## Como identificar a informação errada ou ambígua sobre a sua empresa

Comece pela frase errada. Anote a pergunta feita, onde a resposta apareceu (resultado do Google, ChatGPT, Perplexity, um diretório), a data e o trecho exato. Depois classifique o problema:

- **Fato incorreto:** o valor é falso. A cidade da sede aparece como outra, por exemplo.
- **Fato desatualizado:** já foi verdade, como um endereço antigo.
- **Fato ambíguo:** o valor pode pertencer a outra entidade, como uma empresa de nome parecido ou um homônimo do fundador.
- **Fato ausente:** a resposta deixa de fora algo que deveria estar lá, como a área de atuação.

A classificação define a ação. Para um fato incorreto, peça correção à fonte que o publica. Para um fato ambíguo, reforce os sinais de diferenciação, como nome empresarial completo, CNPJ e cidade aparecendo juntos. Para um fato ausente, publique a informação com clareza em uma página que buscadores e pessoas consigam ler e citar.

Antes de culpar uma fonte externa, procure o erro no seu próprio site. Rodapé antigo, página de serviço esquecida, versão em inglês com dado diferente da versão em português: tudo isso também é fonte. O Google recomenda [usar um idioma por página e ligar as versões entre si](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites), e identifica o idioma pelo conteúdo visível. Se as duas versões dizem coisas diferentes sobre a empresa, corrija o seu site antes de pedir correção a terceiros.

## Como definir os fatos da empresa e da pessoa na página-base

A página-base é o endereço que você indica como fonte oficial sobre uma entidade. Para a empresa, costuma ser a página inicial ou a página Sobre. Para o fundador, uma página própria ou a seção dele na página Sobre.

Primeiro, liste os fatos e o valor exato de cada um. Escreva como deve aparecer, com pontuação e maiúsculas, em uma única grafia: "Advanced Digital Marketing LTDA". Depois, confirme que cada valor está em texto visível na página-base, que qualquer pessoa lê sem abrir o código.

Os dados estruturados vêm em seguida e repetem o que já está visível. A documentação do Google sobre [dados estruturados de Organization](https://developers.google.com/search/docs/appearance/structured-data/organization) diz que essa marcação ajuda o Google a entender os detalhes administrativos da organização e a diferenciá-la de outras, e que pode influenciar o logotipo e o painel de conhecimento. Nenhuma propriedade é obrigatória. Entre as recomendadas estão `legalName`, `taxID` (que deve corresponder ao país do endereço; no Brasil, o CNPJ), `address`, `contactPoint`, `foundingDate` e `sameAs`, que lista os perfis oficiais da empresa em outros sites. A marcação vai na página inicial ou em uma única página que descreva a organização, sem precisar se repetir no site todo. O próprio Google avisa que não garante que recursos baseados em dados estruturados apareçam nos resultados.

Para a pessoa, vale a mesma lógica: nome completo, papel na empresa, cidade e áreas de trabalho, com a mesma grafia. Se o site tem [versões em português e em inglês](/pt-br/blog/seo-site-bilingue/), as duas páginas-base precisam trazer os mesmos fatos. As [tags hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions) só valem quando cada versão aponta para si mesma e para a outra; se uma das páginas não devolve o link, o Google ignora as tags.

## Como alinhar os perfis que você controla e conferir fontes independentes

**Perfis que você controla:** Perfil da Empresa no Google, LinkedIn da empresa e do fundador, Instagram, diretórios em que você mesmo cadastrou a empresa, assinatura de e-mail, apresentações e propostas publicadas em PDF. A regra aqui é copiar os valores da página-base, sem reescrever. Cada perfil público alinhado entra no `sameAs` da entidade a que pertence: os da empresa nos dados estruturados de Organization, os do fundador nos dados da pessoa.

**Fontes independentes:** imprensa, associações, diretórios de terceiros, páginas de parceiros, avaliações. Você não edita esses textos. Dá para pedir correção pelo canal que a fonte oferece, enviando o valor oficial e o link da página-base, e registrar o pedido. Quando uma fonte independente confirma os fatos da página-base, quem pesquisa a sua empresa ganha uma confirmação que não depende de você.

Procure também perfis abandonados, como um perfil antigo criado por alguém que saiu da empresa. Se você tem acesso, atualize ou encerre. Se não tem, registre.

## Como checar as respostas de novo e documentar erros não resolvidos

Você não controla quando uma correção chega às respostas, então cheque com método:

1. Use as mesmas perguntas da primeira anotação, com as mesmas palavras.
2. Teste nos mesmos lugares: Google, os assistentes de IA que seus clientes usam e os diretórios do registro. No Search Console, acompanhe as consultas com o nome da empresa no [relatório de desempenho](https://support.google.com/webmasters/answer/17011259).
3. Repita em datas definidas, por exemplo a cada 30 dias, e anote a data de cada checagem.
4. Marque o resultado de cada fato: corrigido, ainda errado ou mudou de forma.

Respostas de IA variam de uma tentativa para outra, então uma resposta certa isolada não encerra o caso. O registro mostra o padrão ao longo das checagens.

Registre também os erros que não se resolvem. Se uma fonte independente não responde, mantenha a linha aberta no registro com a data do pedido. Assim, quem assumir o processo depois sabe o que já foi tentado.

## Ficha de fatos da ADM

Esta é a ficha de fatos da Advanced Digital Marketing LTDA, montada só com informações que o site da ADM já publica. Cada linha indica a página onde você confere o fato; o rodapé aparece em todas as páginas.

| Fato | Valor oficial | Onde está publicado |
|---|---|---|
| Nome empresarial | Advanced Digital Marketing LTDA | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` (rodapé) |
| Nome curto | ADM | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` (rodapé) |
| CNPJ | 68.425.709/0001-72 | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` (rodapé) |
| Tipo de empresa | LTDA, registrada no CNPJ | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Cidade-sede | São Paulo, Brasil | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Endereço da sede registrada | Publicado na página de contato | `https://advanceddigitalmarketingltda.com/pt-br/contato/` |
| Fundador e operador | Andrew Philip Weilbacher | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Estrutura | Operação conduzida pelo fundador | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Mercados atendidos | Brasil e Estados Unidos | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Áreas de atuação | SEO técnico, GEO, desenvolvimento web e mídia paga | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |
| Serviço de GEO | Estrutura de conteúdo, entidades e sinais de autoridade para ChatGPT, Perplexity e AI Overviews do Google | `https://advanceddigitalmarketingltda.com/pt-br/servicos/geo/` |
| Idiomas do site | Português e inglês | `https://advanceddigitalmarketingltda.com/pt-br/sobre/` |

A ficha deixa de fora data de fundação e número de funcionários, duas propriedades que o Google recomenda, porque o site da ADM ainda não publica esses valores. A ordem é: primeiro o fato visível na página-base, depois a ficha, depois os perfis.

## Registro de divergências: modelo de demonstração

**Modelo de demonstração (linhas ilustrativas, não são divergências encontradas).** A tabela mostra o formato para registrar cada caso. Os valores da coluna "Valor encontrado" foram criados só para exemplificar. A coluna "Valor oficial" vem da ficha de fatos acima.

| Fato | Onde aparece | Valor encontrado | Valor oficial | Ação | Status |
|---|---|---|---|---|---|
| Nome empresarial | Diretório de empresas (exemplo) | Advanced Digital Marketing | Advanced Digital Marketing LTDA | Corrigir no painel do diretório | Corrigido |
| Cidade-sede | Resposta de assistente de IA (exemplo) | Rio de Janeiro | São Paulo, Brasil | Conferir as fontes citadas na resposta e checar de novo em 30 dias | Aberto |
| Papel do fundador | Perfil antigo em rede social (exemplo) | Sócio | Fundador e operador | Atualizar o perfil e incluí-lo no `sameAs` da pessoa | Corrigido |
| Áreas de atuação | Matéria de terceiro (exemplo) | Agência de redes sociais | SEO técnico, GEO, desenvolvimento web e mídia paga | Pedir correção ao veículo com o link da página Sobre | Aguardando terceiro |
| Mercados atendidos | Versão em inglês de uma página (exemplo) | Somente Estados Unidos | Brasil e Estados Unidos | Alinhar o texto das duas versões | Aberto |

Anote ao lado de cada linha a data da ação e de cada checagem. Uma linha só fecha com status "Corrigido" e a data da checagem que confirmou a correção.

## Perguntas frequentes

**Posso pedir direto ao ChatGPT ou ao Google para corrigir uma informação sobre a minha empresa?**
Você pode usar os canais de feedback de cada ferramenta. A parte que depende só de você é corrigir as fontes que essas respostas leem: o seu site, os seus perfis e os pedidos de correção às fontes independentes.

**Vale a pena publicar o CNPJ no site?**
O CNPJ separa a sua empresa de outras com nome parecido, e o Google lista `taxID` entre as propriedades recomendadas, desde que corresponda ao país do endereço. A ADM publica o CNPJ no rodapé de todas as páginas.

**Com que frequência devo revisar a ficha de fatos?**
Sempre que um fato mudar, como endereço, serviços ou responsáveis. Atualize primeiro a página-base, depois os perfis, e registre a mudança. Fora isso, mantenha as checagens nas datas que você definiu.

## Próximo passo

Se a sua empresa aparece com dados errados em buscas ou em respostas de IA, o serviço de [GEO da ADM](/pt-br/servicos/geo/) começa mapeando suas entidades e as menções à marca, e a página [Sobre](/pt-br/sobre/) mostra quem faz o trabalho. [Envie seu contato](/pt-br/contato/) e conte quais informações estão aparecendo erradas: a primeira resposta vem de quem vai analisar o caso, em até um dia útil.
