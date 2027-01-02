title: Frappe CRM com mensagens e ligações no Twilio | ADM
description: Como adicionamos mensagens e registro de ligações ao Frappe CRM. Cada empresa tem sistema e banco de dados próprios e pode trazer contatos do GoHighLevel.

# Frappe CRM | com mensagens e ligações integradas

Empresas de serviços falam com clientes por telefone e perdem o controle de quem disse o quê. Este CRM registra as mensagens e as ligações no lead.

- **Tipo** Sistema para empresas
- **Feito com** Frappe CRM, Python, Twilio, Docker
- **Traz dados do** GoHighLevel

![Frappe CRM: uma ligação recebida em um lead](crm-call)

![Frappe CRM: a lista de leads](crm-leads)

## O pedido

Um cliente pede orçamento pelo site, liga na terça e manda uma foto por mensagem na sexta. A empresa precisa ver as três coisas na mesma página.

## O design

Mantivemos o visual limpo do Frappe CRM e acrescentamos o que faltava. Cada lead e cada negócio ganha uma aba com a conversa completa, com fotos, e respostas prontas para o que a empresa responde todo dia.

## O que descartamos

- **Alugar mais uma plataforma tudo-em-um.** O Frappe CRM tem código aberto, e os dados de cada empresa ficam no banco de dados dela.
- **Um único banco de dados para todos.** Cada empresa tem seu próprio sistema, separado dos outros.
- **Trazer os contatos no escuro.** Um teste mostra as quantidades antes da mudança, e a importação registra o que criou.

## Como foi feito

Criamos um complemento para o Frappe CRM, e as mensagens e ligações passam pelo Twilio. Uma mensagem de um número desconhecido abre um lead novo. Quando o cliente responde STOP, as mensagens param, e START volta a ativá-las. As ligações podem ir para um serviço de atendimento e mesmo assim aparecer no lead. Um formulário do site também pode criar um lead.

## O que o dono controla

Leads, negócios, respostas prontas e quem pode entrar.

## Guarde as conversas com clientes no lead

[Ver gestão de CRM](/pt-br/servicos/gestao-de-crm/)
