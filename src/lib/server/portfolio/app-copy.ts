import { C, L, type CopySource } from '../../localized-copy'
import type { AppId } from '../../portfolio-routes'
import type { PortfolioProjectCopy } from './types'

/** The app and tool pages of the portfolio, in the approved wording. */
export const APP_COPY: CopySource<Record<AppId, PortfolioProjectCopy>> = {
  'moderaty': {
    title: L('Web App Design: Moderaty for YouTube Creators | ADM', 'Criação de aplicativo web: Moderaty | ADM'),
    description: L('How we built Moderaty, a comment moderation app for YouTube creators. Your rules run first, AI scores the rest, and you review the close calls.', 'Como criamos o Moderaty, app de moderação de comentários para criadores do YouTube. Suas regras vêm primeiro, a IA avalia o resto e você decide.'),
    heading: [C('Moderaty,'), L('comment moderation for YouTube creators', 'moderação de comentários para criadores do YouTube')],
    summary: L('Moderaty is our own app for creators who want to read their comments again without going through the hateful ones first.', 'O Moderaty é um aplicativo nosso para criadores que querem voltar a ler os comentários sem passar antes pelos de ódio.'),
    visit: { href: C('https://moderaty.com/'), label: L('Visit moderaty.com', 'Visitar moderaty.com') },
    glance: [
      [L('Type', 'Tipo'), L('Web app, our own product', 'Aplicativo web, produto nosso')],
      [L('Built with', 'Feito com'), C('SvelteKit, TypeScript, OpenAI, Stripe')],
      [L('License', 'Licença'), L('PolyForm Shield, source-available', 'PolyForm Shield, código-fonte disponível')],
    ],
    pictures: [
      { id: C('moderaty-home'), alt: L('Moderaty: homepage on desktop', 'Moderaty: página inicial no computador') },
      { id: C('moderaty-queue'), alt: L('Moderaty: review queue with made-up comments', 'Moderaty: fila de revisão com comentários fictícios') },
      { id: C('moderaty-phone'), alt: L('Moderaty: homepage on a phone', 'Moderaty: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('A busy creator can\'t read every comment, and a blocked-word list misses what people mean. Moderaty had to handle the obvious ones alone, ask about the rest, and show why it did what it did.', 'Um criador ocupado não consegue ler todos os comentários, e uma lista de palavras bloqueadas não entende o que as pessoas querem dizer. O Moderaty precisava resolver os casos óbvios sozinho, perguntar sobre os outros e mostrar o motivo de cada decisão.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [],
        points: [
          { lead: L('Color:', 'Cores:'), text: L('Dark, flat, and one red.', 'Escuro, chapado e com um só vermelho.') },
          { lead: L('Type:', 'Letras:'), text: L('Archivo for reading, JetBrains Mono for the stamps.', 'Archivo para leitura, JetBrains Mono nos carimbos.') },
          { lead: L('The stamp:', 'O carimbo:'), text: L('Each verdict lands like a rubber stamp. Cards and buttons have rounded corners, and the stamp is square.', 'Cada decisão aparece como uma carimbada. Cartões e botões têm cantos arredondados, e o carimbo tem cantos retos.') },
          { lead: L('Homepage:', 'Página inicial:'), text: L('Made-up comments arrive one by one and get judged while you watch.', 'Comentários fictícios chegam um a um e são julgados enquanto você olha.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('AI for everything.', 'IA para tudo.'), text: L('Your own keywords and blocked users run first, because you already decided those.', 'Suas palavras-chave e seus usuários bloqueados vêm primeiro, porque isso você já decidiu.') },
          { lead: L('Acting on a guess.', 'Agir por palpite.'), text: L('When the score is uncertain, the comment waits for a person.', 'Quando a nota é incerta, o comentário espera por uma pessoa.') },
          { lead: L('Gradients, glows and shadows.', 'Degradês, brilhos e sombras.'), text: L('Thin borders and two shades of dark do that job.', 'Bordas finas e dois tons de escuro cumprem esse papel.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('A creator connects a channel with Google sign-in. New comments pass through the creator\'s rules, then an OpenAI model scores what\'s left. An audit log records each action and its reason. A dry run shows what Moderaty would do before it touches a comment. Channel access keys are stored encrypted.', 'O criador conecta o canal com o login do Google. Os comentários novos passam pelas regras dele, e um modelo da OpenAI avalia o que sobra. Um registro guarda cada ação e o motivo. Um modo de teste mostra o que o Moderaty faria antes de mexer em qualquer comentário. As chaves de acesso ao canal ficam criptografadas.')],
        points: [],
      },
      {
        heading: L('What the creator controls', 'O que o criador controla'),
        copy: [L('The rules, the blocked list, how strict the scoring is, and the queue of undecided comments. Creators can use our hosted version or run Moderaty on their own server.', 'As regras, a lista de bloqueados, o rigor da avaliação e a fila de comentários sem decisão. Ele pode usar a nossa versão hospedada ou rodar o Moderaty no próprio servidor.')],
        points: [],
      },
    ],
    closing: { heading: L('Tell us about the app you need', 'Conte de qual aplicativo você precisa') },
    next: C('app-plans'),
  },
  'youtube-comment-finder': {
    title: L('Free Tool Design: YouTube Comment Finder | ADM', 'Ferramenta grátis: YouTube Comment Finder | ADM'),
    description: L('How we designed and built youtubecommentfinder.app, a free tool that searches the comments on any public YouTube video, with no sign-in or extension.', 'Como criamos o youtubecommentfinder.app, ferramenta grátis que busca nos comentários de qualquer vídeo público do YouTube, sem login nem extensão.'),
    heading: [C('YouTube Comment Finder,'), L('a free search tool', 'uma ferramenta de busca grátis')],
    summary: L('We built this tool for anyone who remembers a YouTube comment and can\'t find it again.', 'Criamos esta ferramenta para quem se lembra de um comentário no YouTube e não consegue achá-lo de novo.'),
    visit: { href: C('https://youtubecommentfinder.app/'), label: L('Visit youtubecommentfinder.app', 'Visitar youtubecommentfinder.app') },
    glance: [
      [L('Type', 'Tipo'), L('Free web tool, our own product', 'Ferramenta web grátis, produto nosso')],
      [L('Built with', 'Feito com'), C('SvelteKit, TypeScript, SQLite')],
    ],
    pictures: [
      { id: C('finder-home'), alt: L('YouTube Comment Finder: homepage on desktop', 'YouTube Comment Finder: página inicial no computador') },
      { id: C('finder-phone'), alt: L('YouTube Comment Finder: homepage on a phone', 'YouTube Comment Finder: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('YouTube doesn\'t give viewers a search box for comments, so we built one. Paste a video link, type a word, a phrase or an @mention, and read the matches. It also introduces creators to Moderaty.', 'O YouTube não oferece aos espectadores uma busca nos comentários, então criamos uma. Cole o link de um vídeo, digite uma palavra, uma frase ou uma @menção e leia os resultados. A ferramenta também apresenta o Moderaty aos criadores.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('The tool is the homepage. The search box sits at the top and the explanation waits below it. It shares Moderaty\'s dark background and red, so the two read as one family. When something goes wrong, the message says what happened and what to do next.', 'A ferramenta é a página inicial. A busca fica no topo e a explicação vem abaixo. O fundo escuro e o vermelho são os mesmos do Moderaty, então os dois parecem da mesma família. Quando algo dá errado, a mensagem diz o que aconteceu e o que fazer.')],
        points: [],
      },
      {
        heading: L('What we left out', 'O que deixamos de fora'),
        copy: [],
        points: [
          { lead: L('Sign-in.', 'Login.'), text: L('You can search without an account.', 'Você pesquisa sem criar conta.') },
          { lead: L('A browser extension.', 'Extensão de navegador.'), text: L('It\'s a web page, so it works on a phone too.', 'É uma página web, então funciona no celular também.') },
          { lead: L('A sales page before the tool.', 'Página de vendas antes da ferramenta.'), text: L('The search box is the first thing on the screen.', 'A busca é a primeira coisa na tela.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('It\'s built with SvelteKit and YouTube\'s official data service. YouTube limits how much we can ask for each day, so each visitor gets three videos a day and can keep searching those. The daily count uses a scrambled code in place of an IP address.', 'Usamos SvelteKit e o serviço oficial de dados do YouTube. O YouTube limita o quanto podemos consultar por dia, então cada visitante tem três vídeos por dia e pode continuar pesquisando neles. A contagem diária usa um código embaralhado no lugar do endereço IP.')],
        points: [],
      },
    ],
    closing: { heading: L('Could a free tool bring you customers?', 'Uma ferramenta grátis traria clientes para você?') },
    next: C('app-plans'),
  },
  'seo-research': {
    title: L('SEO Research: The Keyword Tool We Built | ADM', 'SEO Research: a ferramenta que criamos | ADM'),
    description: L('How we built SEO Research, a keyword tool that runs on your own computer. It studies the pages that already rank and writes a report.', 'Como criamos o SEO Research, ferramenta de palavras-chave que roda no seu computador. Ela estuda as páginas bem posicionadas e escreve um relatório.'),
    heading: [C('SEO Research,'), L('a keyword tool that runs on your computer', 'uma ferramenta de palavras-chave que roda no seu computador')],
    summary: L('SEO Research is for people who plan content and want to know what the pages at the top have in common.', 'O SEO Research é para quem planeja conteúdo e quer saber o que as páginas do topo têm em comum.'),
    glance: [
      [L('Type', 'Tipo'), L('Command-line tool, our own product', 'Ferramenta de linha de comando, produto nosso')],
      [L('Runs on', 'Roda em'), L('Your own computer', 'Seu próprio computador')],
      [L('Built with', 'Feito com'), C('Python')],
    ],
    pictures: [
      { id: C('seo-run'), alt: L('SEO Research: a run in the terminal, with example data', 'SEO Research: a ferramenta rodando no terminal, com dados de exemplo') },
      { id: C('seo-report'), alt: L('SEO Research: a finished report, with example data', 'SEO Research: um relatório pronto, com dados de exemplo') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('We wanted to see the evidence behind a keyword as well as a score, so this tool starts from the pages that already rank.', 'Queríamos ver as evidências por trás de uma palavra-chave, além da nota, então a ferramenta parte das páginas que já estão bem posicionadas na busca.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('You type one command and get a report you can search and keep.', 'Você digita um comando e recebe um relatório que pode guardar e consultar por busca.')],
        points: [],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('A website with accounts.', 'Um site com contas.'), text: L('The tool runs on your computer and saves your reports there.', 'A ferramenta roda no seu computador e salva os relatórios nele.') },
          { lead: L('A score with no explanation.', 'Uma nota sem explicação.'), text: L('The report shows the numbers behind each finding.', 'O relatório mostra os números por trás de cada conclusão.') },
          { lead: L('Paying twice for the same data.', 'Pagar duas vezes pelos mesmos dados.'), text: L('The tool saves what it collects, so a stopped run picks up where it left off.', 'A ferramenta guarda o que coleta, então uma pesquisa interrompida continua de onde parou.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('It\'s written in Python. The tool starts from one keyword, reads the pages that already rank and writes the report. It can run on example data first, and live data starts only when you switch it on.', 'Ela foi escrita em Python. Parte de uma palavra-chave, lê as páginas que já estão bem posicionadas na busca e escreve o relatório. Pode rodar primeiro com dados de exemplo, e os dados reais só entram quando você ativa.')],
        points: [],
      },
    ],
    closing: { heading: L('Want research like this for your market?', 'Quer uma pesquisa assim para o seu mercado?'), text: L('Tell us your market, or ask about the tool.', 'Conte qual é o seu mercado ou pergunte sobre a ferramenta.') },
    next: C('technical-seo'),
  },
  'crm-with-texting': {
    title: L('Frappe CRM With Texting and Calls on Twilio | ADM', 'Frappe CRM com mensagens e ligações no Twilio | ADM'),
    description: L('How we added texting and call logs to Frappe CRM. Each business gets its own system and database, and contacts can move over from GoHighLevel.', 'Como adicionamos mensagens e registro de ligações ao Frappe CRM. Cada empresa tem sistema e banco de dados próprios e pode trazer contatos do GoHighLevel.'),
    heading: [L('Frappe CRM with texting', 'Frappe CRM'), L('and calls built in', 'com mensagens e ligações integradas')],
    summary: L('Service companies talk to customers by phone and lose track of who said what. This CRM keeps the texts and calls on the lead.', 'Empresas de serviços falam com clientes por telefone e perdem o controle de quem disse o quê. Este CRM registra as mensagens e as ligações no lead.'),
    glance: [
      [L('Type', 'Tipo'), L('Business software', 'Sistema para empresas')],
      [L('Built with', 'Feito com'), C('Frappe CRM, Python, Twilio, Docker')],
      [L('Moves from', 'Traz dados do'), C('GoHighLevel')],
    ],
    pictures: [],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('A customer asks for a quote online, calls on Tuesday and texts a photo on Friday. The company needs all three on one page.', 'Um cliente pede orçamento pelo site, liga na terça e manda uma foto por mensagem na sexta. A empresa precisa ver as três coisas na mesma página.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('We kept the clean layout of Frappe CRM and added what was missing. Each lead and deal gets a Texts tab with the full conversation, pictures included, and saved replies for the answers a company gives every day.', 'Mantivemos o visual limpo do Frappe CRM e acrescentamos o que faltava. Cada lead e cada negócio ganha uma aba com a conversa completa, com fotos, e respostas prontas para o que a empresa responde todo dia.')],
        points: [],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('Renting another all-in-one platform.', 'Alugar mais uma plataforma tudo-em-um.'), text: L('Frappe CRM is open source, and each company\'s data sits in its own database.', 'O Frappe CRM tem código aberto, e os dados de cada empresa ficam no banco de dados dela.') },
          { lead: L('One shared database for everyone.', 'Um único banco de dados para todos.'), text: L('Each business gets its own system, separate from the others.', 'Cada empresa tem seu próprio sistema, separado dos outros.') },
          { lead: L('Moving contacts in one blind step.', 'Trazer os contatos no escuro.'), text: L('A practice run shows the counts before anything moves, and the import logs what it created.', 'Um teste mostra as quantidades antes da mudança, e a importação registra o que criou.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('We built an add-on for Frappe CRM, and Twilio carries the texts and calls. A text from an unknown number opens a new lead. When a customer replies STOP, the texts stop, and START turns them back on. Calls can go to an answering service and still show up on the lead. A website form can create a lead too.', 'Criamos um complemento para o Frappe CRM, e as mensagens e ligações passam pelo Twilio. Uma mensagem de um número desconhecido abre um lead novo. Quando o cliente responde STOP, as mensagens param, e START volta a ativá-las. As ligações podem ir para um serviço de atendimento e mesmo assim aparecer no lead. Um formulário do site também pode criar um lead.')],
        points: [],
      },
      {
        heading: L('What the owner controls', 'O que o dono controla'),
        copy: [L('Leads, deals, saved replies and who can sign in.', 'Leads, negócios, respostas prontas e quem pode entrar.')],
        points: [],
      },
    ],
    closing: { heading: L('Keep customer conversations on the lead', 'Guarde as conversas com clientes no lead') },
    next: C('crm-management'),
  },
  'test-lock': {
    title: L('test-lock: Protect Tests From AI Coding Tools | ADM', 'test-lock: proteja seus testes da IA | ADM'),
    description: L('test-lock is a Claude Code plugin and GitHub check that stops AI coding tools from weakening a project\'s tests. See what it refuses and how it\'s built.', 'O test-lock é um plugin do Claude Code e uma verificação no GitHub que impede ferramentas de IA de enfraquecer os testes de um projeto.'),
    heading: [C('test-lock,'), L('a guard for your software tests', 'uma proteção para os testes do seu software')],
    summary: L('test-lock is for developers who let AI write code and still need tests they can trust.', 'O test-lock é para desenvolvedores que deixam a IA escrever código e ainda precisam de testes confiáveis.'),
    visit: { href: C('https://github.com/Advanced-Digital-Marketing-LTDA/test-lock'), label: L('See test-lock on GitHub', 'Ver o test-lock no GitHub') },
    glance: [
      [L('Type', 'Tipo'), L('Developer tool, our own project', 'Ferramenta para desenvolvedores, projeto nosso')],
      [L('Works with', 'Funciona com'), C('Claude Code, GitHub')],
      [L('Built with', 'Feito com'), C('Python')],
      [L('License', 'Licença'), L('PolyForm Shield, source-available', 'PolyForm Shield, código-fonte disponível')],
    ],
    pictures: [
      { id: C('test-lock-refusal'), alt: L('test-lock: test-lock refusing an edit', 'test-lock: o test-lock recusando uma edição') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('Ask an AI tool to make a failing test pass and it can fix the code or soften the test. Either way, the test passes. We run AI coding tools every day, so we built test-lock to block the second one.', 'Peça a uma ferramenta de IA que resolva um teste que está falhando, e ela pode consertar o código ou afrouxar o teste. Nos dois casos, o teste passa. Usamos ferramentas de IA para programar todos os dias, então criamos o test-lock para barrar o segundo caminho.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('test-lock says no in plain words. Each refusal names the file, what the edit would have weakened, and what to do about it.', 'O test-lock diz não em palavras simples. Cada recusa informa o arquivo, o que a edição enfraqueceria e o que fazer.')],
        points: [],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('Trusting instructions.', 'Confiar em instruções.'), text: L('test-lock checks the edit itself.', 'O test-lock confere a edição em si.') },
          { lead: L('Locking bad tests.', 'Travar testes ruins.'), text: L('It reviews the tests you have first and points out the ones that can\'t fail.', 'Ele revisa antes os testes que você já tem e aponta os que não conseguem falhar.') },
          { lead: L('Checking in one place.', 'Conferir em um só lugar.'), text: L('It works while the AI is editing and again on GitHub before the change goes in.', 'Ele atua enquanto a IA edita e de novo no GitHub, antes de a mudança entrar.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('It\'s written in Python and refuses 31 behaviors, such as removing a check, skipping a test or claiming a pass without a full run. It also breaks your code on purpose to find tests that stay green when they shouldn\'t. Some of its patterns come from two open-source projects, credited in the code.', 'Ele foi escrito em Python e recusa 31 comportamentos, como remover uma verificação, pular um teste ou dizer que tudo passou sem rodar os testes por completo. Também quebra seu código de propósito para achar testes que continuam passando quando deveriam falhar. Alguns padrões vêm de dois projetos de código aberto, com crédito no código.')],
        points: [],
      },
    ],
    closing: { heading: L('Need software built with checks like these?', 'Precisa de um software com verificações como essas?') },
    next: C('app-plans'),
  },
}
