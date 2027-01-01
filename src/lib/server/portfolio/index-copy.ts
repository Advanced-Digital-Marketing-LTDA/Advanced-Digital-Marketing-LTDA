import { C, L, type CopySource } from '../../localized-copy'
import type { PortfolioIndexCopy } from './types'

/** The portfolio page, in the approved wording. */
export const PORTFOLIO_INDEX_COPY: CopySource<PortfolioIndexCopy> = {
  title: L('Web Development Portfolio: Websites and Apps | ADM', 'Portfólio de desenvolvimento web: sites e apps | ADM'),
  description: L('Websites and apps designed and built by Advanced Digital Marketing LTDA. See the brief, the design choices, what we turned down and how each one is built.', 'Sites e aplicativos criados pela Advanced Digital Marketing LTDA. Veja o pedido, as escolhas de design, o que descartamos e como cada um foi feito.'),
  heading: [L('Website and app', 'Portfólio'), L('portfolio', 'de sites e aplicativos')],
  summary: L('Five websites and five apps and tools, designed and built by one owner-operated digital marketing agency. Open any project to see who it\'s for, why it looks the way it does, which ideas we turned down and what it runs on.', 'Cinco sites e cinco aplicativos e ferramentas, criados por uma agência de marketing digital operada pelo próprio dono. Abra um projeto para ver para quem ele foi feito, por que tem essa cara, quais ideias descartamos e em que tecnologia ele roda.'),
  seeWebsites: L('See the websites', 'Ver os sites'),
  seeApps: L('See the apps', 'Ver os aplicativos'),
  websites: {
    heading: L('Websites', 'Sites'),
    items: [
      {
        id: C('the-lippincott-team'),
        name: C('The Lippincott Team'),
        text: L('Real estate, Cypress, Texas. Homeowners choosing a listing agent can check the numbers, then call.', 'Imobiliária, Cypress, Texas. Quem está escolhendo o corretor para vender a casa pode conferir os números e depois ligar.'),
        link: L('See how we built The Lippincott Team\'s site', 'Veja como fizemos o site da The Lippincott Team'),
      },
      {
        id: C('island-life-custom-pools'),
        name: C('Island Life Custom Pools'),
        text: L('Custom pool builder, Tomball, Texas. Large project photos, a payment estimator beside the quote form, and pages the owner edits.', 'Construtora de piscinas, Tomball, Texas. Fotos grandes dos projetos, simulador de parcelas ao lado do formulário de orçamento e páginas que o dono edita.'),
        link: L('See how we built Island Life', 'Veja como fizemos o site da Island Life'),
      },
      {
        id: C('island-time-pool-care'),
        name: C('Island Time Pool Care'),
        text: L('Weekly pool service, Greater Houston. Every quote request becomes a lead in the company\'s CRM.', 'Limpeza semanal de piscinas, Grande Houston. Cada pedido de orçamento vira um lead no CRM da empresa.'),
        link: L('See how we built Island Time', 'Veja como fizemos o site da Island Time'),
      },
      {
        id: C('taffeta-bureau'),
        name: C('Taffeta Bureau'),
        text: L('Shopping page, our own project. Eight pairs of pants in one column, each with a direct link to the store.', 'Página de compras, projeto nosso. Oito calças em uma coluna, cada uma com link direto para a loja.'),
        link: L('See how we built Taffeta Bureau', 'Veja como fizemos o Taffeta Bureau'),
      },
      {
        id: C('advanced-digital-marketing'),
        name: C('Advanced Digital Marketing LTDA'),
        text: L('This website. Two languages, online checkout in dollars and reais, and a Japanese cyberpunk city.', 'Este site. Dois idiomas, pagamento online em dólares e reais e uma cidade cyberpunk japonesa.'),
        link: L('See how we built this website', 'Veja como fizemos este site'),
      },
    ],
  },
  apps: {
    heading: L('Apps and tools', 'Aplicativos e ferramentas'),
    items: [
      {
        id: C('moderaty'),
        name: C('Moderaty'),
        text: L('Comment moderation for YouTube creators. Your rules run first, AI scores the rest, and you decide the close calls.', 'Moderação de comentários para criadores do YouTube. Suas regras vêm primeiro, a IA avalia o resto e você decide os casos duvidosos.'),
        link: L('See how we built Moderaty', 'Veja como fizemos o Moderaty'),
      },
      {
        id: C('youtube-comment-finder'),
        name: C('YouTube Comment Finder'),
        text: L('Free search for the comments on any public YouTube video. No sign-in.', 'Busca grátis nos comentários de qualquer vídeo público do YouTube. Sem login.'),
        link: L('See how we built YouTube Comment Finder', 'Veja como fizemos o YouTube Comment Finder'),
      },
      {
        id: C('seo-research'),
        name: C('SEO Research'),
        text: L('A keyword research tool that runs on your own computer. Give it one keyword and it studies the pages that already rank.', 'Ferramenta de pesquisa de palavras-chave que roda no seu computador. Você informa uma palavra-chave, e ela estuda as páginas que já estão bem posicionadas na busca.'),
        link: L('See how we built SEO Research', 'Veja como fizemos o SEO Research'),
      },
      {
        id: C('crm-with-texting'),
        name: L('CRM with texting', 'CRM com mensagens de texto'),
        text: L('Leads, calls and text messages in one place, on open-source software that we host for you.', 'Leads, ligações e mensagens em um só lugar, em um software de código aberto que nós hospedamos para você.'),
        link: L('See how we built the CRM', 'Veja como fizemos o CRM'),
      },
      {
        id: C('test-lock'),
        name: C('test-lock'),
        text: L('A guard for software tests. It stops AI coding tools from weakening the tests that check their own work.', 'Proteção para testes de software. Impede que ferramentas de IA enfraqueçam os testes que conferem o trabalho delas.'),
        link: L('See how we built test-lock', 'Veja como fizemos o test-lock'),
      },
    ],
  },
  inDevelopment: {
    heading: L('In development', 'Em desenvolvimento'),
    items: [
      { name: C('ClientSearch'), text: L('Finds public posts from people who want to hire, scores each one and suggests a reply. You answer from your own account.', 'Encontra posts públicos de quem quer contratar, dá uma nota a cada um e sugere uma resposta. Você responde pela sua própria conta.') },
      { name: L('Private phone app', 'App privado de telefone'), text: L('Calls and texts on your own number, with an encrypted history and passkey sign-in. Web and Android.', 'Ligações e mensagens no seu próprio número, com histórico criptografado e login por chave de acesso (passkey). Web e Android.') },
      { name: C('Absolute Command'), text: L('A strategy game set in the Winter War of 1939. Lead a squad on the ground or move whole companies on a map.', 'Jogo de estratégia na Guerra de Inverno de 1939. Comande um esquadrão em campo ou mova companhias inteiras no mapa.') },
    ],
  },
  questions: {
    heading: L('Questions about working with us', 'Perguntas sobre trabalhar com a gente'),
    items: [
      { name: L('Who does the work?', 'Quem faz o trabalho?'), text: L('Andrew Philip Weilbacher, the owner and operator. He designs and builds each project, and he answers your emails.', 'Andrew Philip Weilbacher, fundador e operador. Ele cria e desenvolve cada projeto e responde aos seus e-mails.') },
      { name: L('Can I edit my own website?', 'Posso editar meu próprio site?'), text: L('Yes, if you want to. The Lippincott Team, Island Life and Island Time sites all have an editor where the client changes text, sections, pages and menus.', 'Sim, se você quiser. Os sites da The Lippincott Team, da Island Life e da Island Time têm um editor em que o cliente muda textos, seções, páginas e menus.') },
      { name: L('Can you rebuild the site I already have?', 'Vocês refazem o site que eu já tenho?'), text: L('Yes. Island Life moved from WordPress and Island Time moved from Duda. Their old addresses lead to the new pages.', 'Sim. O site da Island Life veio do WordPress, e o da Island Time, do Duda. Os endereços antigos levam às páginas novas.') },
      { name: L('Do you build apps for clients?', 'Vocês criam aplicativos para clientes?'), text: L('Yes. Apps start with the same inquiry form as websites. Tell us what the app has to do and who will use it.', 'Sim. O aplicativo começa pelo mesmo formulário de contato dos sites. Conte o que ele precisa fazer e quem vai usar.') },
    ],
  },
  closing: { heading: L('Have a website or an app in mind?', 'Pensando em um site ou aplicativo?'), text: L('Tell us what it has to do. Andrew reads every message.', 'Conte o que ele precisa fazer. O Andrew lê todas as mensagens.') },
}
