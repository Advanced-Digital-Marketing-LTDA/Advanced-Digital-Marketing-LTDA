import { C, L, type CopySource } from '../../localized-copy'
import type { WebsiteId } from '../../portfolio-routes'
import type { PortfolioProjectCopy } from './types'

/** The website pages of the portfolio, in the approved wording. */
export const WEBSITE_COPY: CopySource<Record<WebsiteId, PortfolioProjectCopy>> = {
  'the-lippincott-team': {
    title: L('Real Estate Website Design: The Lippincott Team | ADM', 'Site para imobiliária: The Lippincott Team | ADM'),
    description: L('How we designed and built the website of The Lippincott Team, realtors in Cypress, Texas: sourced numbers, one red accent, and pages the team edits.', 'Como criamos o site da The Lippincott Team, corretores em Cypress, Texas: números com fonte, um vermelho de destaque e páginas que a equipe edita.'),
    heading: [L('A real estate website for', 'Um site de imobiliária'), L('The Lippincott Team', 'para a The Lippincott Team')],
    summary: L('We designed and built this site for a realtor team in Cypress, Texas. It speaks first to Northwest Houston homeowners choosing a listing agent, then to buyers, and success is a phone call.', 'Criamos este site para uma equipe de corretores em Cypress, Texas. Ele fala primeiro com proprietários do noroeste de Houston que estão escolhendo quem vai vender a casa, depois com compradores. O resultado que conta é uma ligação.'),
    visit: { href: C('https://thelippincottteam.com/'), label: L('Visit thelippincottteam.com', 'Visitar thelippincottteam.com') },
    glance: [
      [L('Client', 'Cliente'), C('The Lippincott Team, eXp Realty')],
      [L('Place', 'Local'), C('Cypress, Texas')],
      [L('Built with', 'Feito com'), C('Astro, TinaCMS')],
      [L('Moved from', 'Veio do'), C('WordPress')],
    ],
    pictures: [
      { id: C('lippincott-home'), alt: L('The Lippincott Team: homepage on desktop', 'The Lippincott Team: página inicial no computador') },
      { id: C('lippincott-phone'), alt: L('The Lippincott Team: homepage on a phone', 'The Lippincott Team: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('The team sells homes across Cypress and Northwest Houston. A homeowner comparing agents wants proof, then a person to call. The site has to give both in the first minute, and it had to keep the addresses Google already knew from the WordPress site.', 'A equipe vende casas em Cypress e no noroeste de Houston. Quem compara corretores quer provas e depois uma pessoa para quem ligar. O site precisa dar as duas coisas no primeiro minuto. Também precisava manter os endereços que o Google já conhecia do site em WordPress.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('We called the idea "The Verified Record". Numbers do the persuading, and each one names its source.', 'Chamamos a ideia de "The Verified Record", o registro verificado. Os números convencem, e cada um mostra de onde veio.')],
        points: [
          { lead: L('Type:', 'Letras:'), text: L('Fraunces, a light serif, carries headlines, quotes and numbers. Inter handles everything else.', 'Fraunces, uma serifada leve, nos títulos, nas citações e nos números. Inter no resto.') },
          { lead: L('Color:', 'Cores:'), text: L('Each heading gets one phrase in italics, red on light sections and gold on dark ones. Gold also marks awards and star ratings.', 'Cada título tem um trecho em itálico, vermelho nas seções claras e dourado nas escuras. O dourado também marca prêmios e estrelas de avaliação.') },
          { lead: C('Layout:'), text: L('Ivory and ink sections alternate. Thin lines divide the facts like a ledger.', 'Seções em marfim e em preto-nanquim se alternam. Linhas finas separam os dados, como em um livro-caixa.') },
          { lead: L('Depth:', 'Profundidade:'), text: L('Buttons and videos cast shadows. Everything else stays flat.', 'Só botões e vídeos têm sombra.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [L('An earlier look used Montserrat headlines and closed on a solid red section. When everything is red, nothing stands out, so we cut red to one accent.', 'Uma versão anterior usava títulos em Montserrat e terminava em uma seção toda vermelha. Quando tudo é vermelho, nada se destaca, então deixamos o vermelho só nos detalhes.')],
        points: [],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('Astro turns the site into finished HTML before anyone visits, so a phone downloads a page that\'s ready to read. Content lives in TinaCMS. The old WordPress addresses still work, and the ones that changed point to their new pages. Community and school district pages answer what buyers ask about a neighborhood.', 'O Astro transforma o site em HTML pronto antes da visita, então o celular baixa uma página que já pode ser lida. O conteúdo fica no TinaCMS. Os endereços antigos do WordPress continuam funcionando, e os que mudaram levam às páginas novas. Páginas de bairros e distritos escolares respondem às perguntas dos compradores sobre cada bairro.')],
        points: [],
      },
      {
        heading: L('What the team controls', 'O que a equipe controla'),
        copy: [L('The team opens a visual editor, changes text and photos, and publishes. On the community, school and information pages they can also add and reorder sections.', 'A equipe abre um editor visual, muda textos e fotos e publica. Nas páginas de bairros, escolas e informações, também pode adicionar e reordenar seções.')],
        points: [],
      },
      {
        heading: L('Speed', 'Velocidade'),
        copy: [L('On January 1, 2027, the homepage scored 96 on mobile and 99 on desktop in Lighthouse, Google\'s page speed test. Those are the median results of five runs on each.', 'Em 1º de janeiro de 2027, a página inicial marcou 96 no celular e 99 no computador no Lighthouse, o teste de velocidade do Google. São as medianas de cinco testes em cada um.')],
        points: [],
        link: { href: C('/case-studies/the-lippincott-team/'), label: L('Read the search and AI results in the case study', 'Ler os resultados de busca e IA no estudo de caso (em inglês)') },
      },
    ],
    closing: { heading: L('Planning a real estate website?', 'Planejando um site de imobiliária?') },
    next: C('website-plans'),
  },
  'island-life-custom-pools': {
    title: L('Pool Builder Website Design: Island Life | ADM', 'Site para construtora de piscinas: Island Life | ADM'),
    description: L('How we built islandlifecustompools.com for a Tomball, Texas pool builder: large project photos, with a payment estimator beside the quote form.', 'Como criamos o islandlifecustompools.com para uma construtora de piscinas do Texas: fotos grandes e simulador de parcelas ao lado do formulário.'),
    heading: [L('A pool builder website for', 'Um site de construtora de piscinas'), L('Island Life Custom Pools', 'para a Island Life Custom Pools')],
    summary: L('This pool builder needed a site for two readers: Greater Houston families planning a first pool, and homeowners upgrading the backyard they have. A quote request and a phone call count the same.', 'Esta construtora precisava de um site para dois públicos: famílias da Grande Houston planejando a primeira piscina e proprietários reformando o quintal que já têm. Pedido de orçamento e ligação valem o mesmo.'),
    visit: { href: C('https://islandlifecustompools.com/'), label: L('Visit islandlifecustompools.com', 'Visitar islandlifecustompools.com') },
    glance: [
      [L('Client', 'Cliente'), C('Island Life Custom Pools')],
      [L('Place', 'Local'), C('Tomball, Texas')],
      [L('Built with', 'Feito com'), C('Astro, TinaCMS')],
      [L('Moved from', 'Veio do'), C('WordPress')],
    ],
    pictures: [
      { id: C('island-life-home'), alt: L('Island Life Custom Pools: homepage on desktop', 'Island Life Custom Pools: página inicial no computador') },
      { id: C('island-life-quote'), alt: L('Island Life Custom Pools: quote form and payment estimator', 'Island Life Custom Pools: formulário de orçamento e simulador de parcelas') },
      { id: C('island-life-phone'), alt: L('Island Life Custom Pools: homepage on a phone', 'Island Life Custom Pools: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('A custom pool is a big purchase, and people want to picture it in their own yard first. The site had to show finished work at full size, show what a pool might cost per month, and make asking for a quote easy from any page.', 'Uma piscina sob medida é uma compra grande, e as pessoas querem primeiro imaginá-la no próprio quintal. O site precisava mostrar obras prontas em tamanho grande, dar uma ideia da parcela mensal e facilitar o pedido de orçamento em qualquer página.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('The site follows a pool project from start to finish: the idea, the plan, the build, the finished yard.', 'O site acompanha um projeto de piscina do começo ao fim: a ideia, a planta, a obra, o quintal pronto.')],
        points: [
          { lead: L('Photos:', 'Fotos:'), text: L('Large and square-cornered, cropped to one shape so they line up.', 'Grandes, de cantos retos e cortadas no mesmo formato, para ficarem alinhadas.') },
          { lead: L('Color:', 'Cores:'), text: L('The client\'s blues and sand yellow. We added one dark navy so small text stays easy to read.', 'Os azuis e o amarelo-areia do cliente. Acrescentamos um azul-marinho escuro para os textos pequenos ficarem fáceis de ler.') },
          { lead: L('Type:', 'Letras:'), text: L('Michroma, a wide technical face, for headlines. Montserrat for the rest.', 'Michroma, uma fonte larga e técnica, nos títulos. Montserrat no resto.') },
          { lead: L('Lists:', 'Listas:'), text: L('Plain ruled lines in place of rows of boxes.', 'Linhas simples no lugar de fileiras de caixas.') },
          { lead: L('Buttons:', 'Botões:'), text: L('One button system across the site. Every quote button asks for the same thing: a free quote.', 'Um só padrão no site inteiro. Todo botão de orçamento pede a mesma coisa: um orçamento grátis.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('A drafting-sheet look.', 'Visual de prancha técnica.'), text: L('Grid marks and sheet numbers were decoration, and the numbers looked like a template.', 'As marcas de grade e os números de folha eram enfeite, e os números pareciam de modelo pronto.') },
          { lead: L('A resort brochure.', 'Folheto de resort.'), text: L('Serif type, cream and brass would look like every other premium brand.', 'Letras serifadas, creme e latão deixariam o site igual ao de qualquer marca de luxo.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('Astro builds the pages ahead of time. The content sits in files with a full history, so an edit can be undone. The payment estimator stands beside the quote form, so a visitor sees a monthly figure and can ask for a quote without changing pages. Fifteen project pages show finished pools, and thirteen service areas have their own page. Old WordPress addresses lead to the new pages. On phones, a bar with the call and quote buttons stays within reach.', 'O Astro monta as páginas com antecedência. O conteúdo fica em arquivos com histórico completo, então toda edição pode ser desfeita. O simulador de parcelas fica ao lado do formulário, e o visitante vê um valor mensal e pede o orçamento sem trocar de página. Quinze páginas mostram piscinas prontas, e treze regiões atendidas têm página própria. Os endereços antigos do WordPress levam às páginas novas. No celular, uma barra mantém os botões de ligação e orçamento à mão.')],
        points: [],
      },
      {
        heading: L('What the owner controls', 'O que o dono controla'),
        copy: [L('Sections can be added, moved, hidden or deleted. The owner can make new pages and edit the menu, the service areas and the FAQ.', 'Ele pode adicionar, mover, esconder ou apagar seções, criar páginas e editar o menu, as regiões atendidas e as perguntas frequentes.')],
        points: [],
      },
    ],
    closing: { heading: L('Put your best projects up front', 'Mostre primeiro seus melhores projetos') },
    next: C('website-plans'),
  },
  'island-time-pool-care': {
    title: L('Pool Service Website Design: Island Time | ADM', 'Site para limpeza de piscinas: Island Time | ADM'),
    description: L('How we designed and built islandtimepoolcare.com, a weekly pool service site for Greater Houston that sends every quote request to the company\'s CRM.', 'Como criamos o islandtimepoolcare.com, site de limpeza semanal de piscinas na Grande Houston que envia cada pedido de orçamento ao CRM da empresa.'),
    heading: [L('A pool service website for', 'Um site de limpeza de piscinas'), L('Island Time Pool Care', 'para a Island Time Pool Care')],
    summary: L('This site sells weekly pool service to Greater Houston homeowners who want someone else to look after the pool.', 'Este site vende limpeza semanal para proprietários da Grande Houston que querem deixar a piscina nas mãos de outra pessoa.'),
    visit: { href: C('https://islandtimepoolcare.com/'), label: L('Visit islandtimepoolcare.com', 'Visitar islandtimepoolcare.com') },
    glance: [
      [L('Client', 'Cliente'), C('Island Time Pool Care')],
      [L('Place', 'Local'), L('Greater Houston, Texas', 'Grande Houston, Texas')],
      [L('Built with', 'Feito com'), C('Astro, TinaCMS, Frappe CRM')],
      [L('Moved from', 'Veio do'), C('Duda')],
    ],
    pictures: [
      { id: C('island-time-home'), alt: L('Island Time Pool Care: homepage on desktop', 'Island Time Pool Care: página inicial no computador') },
      { id: C('island-time-quote'), alt: L('Island Time Pool Care: pool quote page, step by step', 'Island Time Pool Care: página de orçamento, passo a passo') },
      { id: C('island-time-phone'), alt: L('Island Time Pool Care: homepage on a phone', 'Island Time Pool Care: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('Weekly service is a smaller decision than a new pool, and people make it fast. The site had to say what the service is, show where it runs, and take a quote request or a call in a few taps. We had also built the Island Life site, and the two needed to feel related and still be easy to tell apart.', 'Contratar limpeza semanal é uma decisão menor do que construir uma piscina, e as pessoas decidem rápido. O site precisava dizer o que é o serviço, mostrar quais regiões ele atende e receber um pedido ou uma ligação em poucos toques. Também fizemos o site da Island Life, e os dois precisavam parecer parentes e continuar fáceis de distinguir.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('Island Life looks calm and architectural, so we gave Island Time the brighter look of a weekend by the pool.', 'A Island Life tem um visual calmo e arquitetônico, então demos à Island Time a cara alegre de um fim de semana na piscina.')],
        points: [
          { lead: L('Color:', 'Cores:'), text: L('Navy and aqua, with a sunset gradient from peach to yellow.', 'Azul-marinho e turquesa, com um degradê de pôr do sol do pêssego ao amarelo.') },
          { lead: L('Shapes:', 'Formas:'), text: L('Rounded photos and pill buttons.', 'Fotos arredondadas e botões em forma de pílula.') },
          { lead: L('Type:', 'Letras:'), text: L('Heavy Montserrat headlines over Source Sans.', 'Montserrat bem encorpada nos títulos, Source Sans nos textos.') },
          { lead: L('Call or quote:', 'Ligar ou pedir orçamento:'), text: L('Both buttons are the same height, because a call counts as much as a form.', 'Os dois botões têm a mesma altura, porque uma ligação vale tanto quanto um formulário.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('A recolored Island Life.', 'Uma Island Life com outras cores.'), text: L('The two sites share their foundation. Island Time has its own colors, shapes and type, starting from its logo.', 'Os dois sites têm a mesma base. A Island Time tem cores, formas e letras próprias, criadas a partir do logo.') },
          { lead: L('Invented numbers and awards.', 'Números e prêmios inventados.'), text: L('The site says only what the company can back up.', 'O site só diz o que a empresa pode comprovar.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('It\'s built on Astro and TinaCMS, like Island Life, so pages are ready before anyone visits. The quote form creates a lead in the company\'s CRM. Visitors from ads get their own step-by-step quote page with a ZIP code map. Customers can sign up for text messages on a page that records their consent. Eight service area pages cover the towns it serves, and the old Duda page and its contact pop-up lead to the new home and contact pages.', 'O site usa Astro e TinaCMS, como a Island Life, então as páginas ficam prontas antes da visita. O formulário cria um lead no CRM da empresa. Quem chega por anúncio tem uma página de orçamento própria, passo a passo, com mapa de códigos postais. Os clientes podem se cadastrar para receber mensagens de texto em uma página que registra o consentimento. Oito páginas cobrem as cidades atendidas. A antiga página do Duda leva à nova página inicial, e a antiga janela de contato leva à nova página de contato.')],
        points: [],
      },
      {
        heading: L('What the owner controls', 'O que o dono controla'),
        copy: [L('Text, photos, sections, pages and service areas, all in one editor.', 'Textos, fotos, seções, páginas e regiões atendidas, tudo em um só editor.')],
        points: [],
      },
    ],
    closing: { heading: L('Send every quote request to your CRM', 'Envie cada pedido de orçamento ao seu CRM') },
    next: C('crm-management'),
  },
  'taffeta-bureau': {
    title: L('Shopping Page Design: Taffeta Bureau | ADM', 'Página de compras: Taffeta Bureau | ADM'),
    description: L('How we designed and built taffetapants.com, a one-column shopping page for taffeta pants that sends each shopper straight to the store.', 'Como criamos o taffetapants.com, uma página de compras de calças de tafetá em uma só coluna, que leva cada visitante direto à loja.'),
    heading: [C('Taffeta Bureau,'), L('a one-page guide to taffeta pants', 'um guia de calças de tafetá em uma página')],
    summary: L('People see the pants in a video and want to know where to buy them. This page sends them to the store.', 'As pessoas veem a calça em um vídeo e querem saber onde comprar. Esta página leva até a loja.'),
    visit: { href: C('https://taffetapants.com/'), label: L('Visit taffetapants.com', 'Visitar taffetapants.com') },
    glance: [
      [L('Type', 'Tipo'), L('Shopping page, our own project', 'Página de compras, projeto nosso')],
      [L('Built with', 'Feito com'), C('Astro')],
    ],
    pictures: [
      { id: C('taffeta-phone'), alt: L('Taffeta Bureau: homepage on a phone', 'Taffeta Bureau: página inicial no celular') },
      { id: C('taffeta-home'), alt: L('Taffeta Bureau: homepage on desktop', 'Taffeta Bureau: página inicial no computador') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('The visitor arrives from a social video, on a phone, with one question: where do I get those? Each extra tap loses shoppers, so the page sends them straight to the store.', 'O visitante chega de um vídeo nas redes, pelo celular, com uma pergunta: onde compro essa calça? A cada toque a mais, a página perde compradores, então a página leva direto à loja.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [],
        points: [
          { lead: L('Opening:', 'Abertura:'), text: L('The word TAFFETA runs across a fashion photo on periwinkle, under a black header.', 'A palavra TAFFETA atravessa uma foto de moda em fundo azul-pervinca, abaixo de um cabeçalho preto.') },
          { lead: C('Layout:'), text: L('One phone-width column on any screen, like the feed the visitor came from.', 'Uma coluna da largura de um celular em qualquer tela, como o feed de onde o visitante veio.') },
          { lead: L('Color:', 'Cores:'), text: L('Ink black, off-white and periwinkle, with pale yellow tags and a red one for sales.', 'Preto, branco-gelo e azul-pervinca, com etiquetas amarelo-claras e uma vermelha para promoções.') },
          { lead: L('Cards:', 'Cartões:'), text: L('Photo, brand, price where the store gives one, and a button to the store.', 'Foto, marca, preço quando a loja informa e um botão para a loja.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('A menu.', 'Menu.'), text: L('There\'s one page to see.', 'Só existe uma página para ver.') },
          { lead: L('A cart.', 'Carrinho.'), text: L('The stores already have one.', 'As lojas já têm o delas.') },
          { lead: L('Product pages of our own.', 'Páginas de produto próprias.'), text: L('They\'d add a tap between the shopper and the store.', 'Seriam mais um toque entre o comprador e a loja.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('Astro, with the products in one file. Change a price there and the page updates.', 'Astro, com os produtos em um só arquivo. Quando um preço muda ali, a página muda junto.')],
        points: [],
      },
    ],
    closing: { heading: L('Selling from video?', 'Vende por vídeo?') },
    next: C('website-plans'),
  },
  'advanced-digital-marketing': {
    title: L('Marketing Agency Website Design: Our Own Site | ADM', 'Site de agência de marketing: o nosso | ADM'),
    description: L('The design and build of advanceddigitalmarketingltda.com: a Japanese cyberpunk site in English and Portuguese, with checkout in dollars and reais.', 'O design e a criação do advanceddigitalmarketingltda.com: um site cyberpunk japonês em inglês e português, com pagamento em dólares e reais.'),
    heading: [L('How we designed', 'Como criamos'), L('and built this website', 'este site')],
    summary: L('We built our own site for business owners who need to be found online and want to know what it costs before they write to anyone.', 'Fizemos nosso próprio site para donos de empresas que precisam ser encontrados na internet e querem saber o preço antes de escrever para alguém.'),
    glance: [
      [L('Type', 'Tipo'), L('Our own website', 'Nosso próprio site')],
      [L('Languages', 'Idiomas'), L('English, Brazilian Portuguese', 'Inglês, português do Brasil')],
      [L('Built with', 'Feito com'), C('SvelteKit, TypeScript, Tailwind CSS, Stripe')],
    ],
    pictures: [
      { id: C('adm-home'), alt: L('Advanced Digital Marketing LTDA: homepage on desktop', 'Advanced Digital Marketing LTDA: página inicial no computador') },
      { id: C('adm-pricing'), alt: L('Advanced Digital Marketing LTDA: package builder on the Pricing page', 'Advanced Digital Marketing LTDA: montagem do pacote na página Preços') },
      { id: C('adm-phone'), alt: L('Advanced Digital Marketing LTDA: homepage on a phone', 'Advanced Digital Marketing LTDA: página inicial no celular') },
    ],
    sections: [
      {
        heading: L('The brief', 'O pedido'),
        copy: [L('Say what we do in the first screen, put the prices in the open, and send people to the person who does the work. In two languages.', 'Dizer o que fazemos na primeira tela, deixar os preços à vista e levar as pessoas a quem faz o trabalho. Em dois idiomas.')],
        points: [],
      },
      {
        heading: L('The design', 'O design'),
        copy: [L('The site is drawn as a Japanese city at night.', 'O site é desenhado como uma cidade japonesa à noite.')],
        points: [
          { lead: L('Color:', 'Cores:'), text: L('Near-black and warm off-white, a deep blue night city, and one vermilion red.', 'Um tom quase preto, um branco quente, uma cidade noturna em azul profundo e um só vermelho-vivo.') },
          { lead: L('Japanese text:', 'Texto japonês:'), text: L('The characters behind each section are text, so they stay sharp at any size.', 'Os caracteres atrás de cada seção são texto, então ficam nítidos em qualquer tamanho.') },
          { lead: L('Type:', 'Letras:'), text: L('Archivo for headlines, text and labels. Noto Sans JP and Noto Serif JP for the Japanese.', 'Archivo em títulos, textos e rótulos. Noto Sans JP e Noto Serif JP no japonês.') },
          { lead: L('Motion:', 'Movimento:'), text: L('A red screen opens the site. Visitors who ask their device for less motion get less of it.', 'Uma tela vermelha abre o site. Quem configura o aparelho para reduzir animações vê menos delas.') },
        ],
      },
      {
        heading: L('What we turned down', 'O que descartamos'),
        copy: [],
        points: [
          { lead: L('Pure black, cyan and magenta.', 'Preto puro, ciano e magenta.'), text: L('Those are the usual cyberpunk colors, and we wanted ours to look different.', 'São as cores de sempre do cyberpunk, e queríamos que o nosso fosse diferente.') },
          { lead: L('One big picture for the opening screen.', 'Uma só imagem na tela de abertura.'), text: L('Screen readers and search engines need real text, so the words and characters stay separate from the picture of the city.', 'Leitores de tela e buscadores precisam de texto de verdade, então as palavras e os caracteres ficam separados da imagem da cidade.') },
          { lead: L('The vertical Japanese strip on phones.', 'A faixa vertical em japonês no celular.'), text: L('It looks right on a desktop and takes up reading space on a phone.', 'Ela fica bem no computador e rouba espaço de leitura no celular.') },
        ],
      },
      {
        heading: L('How it\'s built', 'Como foi feito'),
        copy: [L('It runs on SvelteKit, and each page is finished on our server before it reaches you. The English and Portuguese versions sit side by side in the code, so when we change one, we can see what to change in the other. The Pricing page has a package builder that ends in a Stripe checkout, in dollars on the English pages and reais on the Portuguese ones.', 'O site roda em SvelteKit, e cada página fica pronta no nosso servidor antes de chegar até você. As versões em inglês e português ficam lado a lado no código, então, quando mudamos uma, vemos o que precisa mudar na outra. Na página Preços, você monta o pacote e paga pelo Stripe, em reais nas páginas em português e em dólares nas páginas em inglês.')],
        points: [],
      },
      {
        heading: L('Speed', 'Velocidade'),
        copy: [L('On January 1, 2027, we tested 23 pages five times each in Lighthouse, on a local copy of the live version. Desktop scores ran from 98 to 99. Mobile scores ran from 95 to 99.', 'Em 1º de janeiro de 2027, testamos 23 páginas cinco vezes cada no Lighthouse, em uma cópia local da versão no ar. As notas no computador ficaram entre 98 e 99. No celular, entre 95 e 99.')],
        points: [],
      },
    ],
    closing: { heading: L('Get a site that looks like your business', 'Tenha um site com a cara da sua empresa') },
    next: C('website-plans'),
  },
}
