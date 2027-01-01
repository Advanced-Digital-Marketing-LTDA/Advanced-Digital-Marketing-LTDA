import type { Locale } from './locale'
import { C, L, resolveCopy, type CopySource } from './localized-copy'
import { INQUIRY_CTA } from './common-copy'
import { CRM_SUMMARY, TECHNICAL_SEO_STEPS, type ServiceId } from './services'

/**
 * Browser-side bound for the `/api/checkout/stripe` round-trip.
 *
 * Deliberately LONGER than the server's `STRIPE_REQUEST_TIMEOUT_MS` (15s in
 * `src/lib/server/stripe.ts`): this timer starts when the browser issues
 * the fetch, so it also covers browser→function latency and server
 * processing. An equal or shorter client timeout could abort right as the
 * server returns the checkout URL, turning a successful checkout session into
 * a generic failure. Guarded by `checkout-timeouts.unit.test.ts`.
 */
export const CHECKOUT_REQUEST_TIMEOUT_MS = 30_000

/**
 * Browser-side bound for the `/api/contact/submit` round-trip.
 *
 * Deliberately LONGER than the server's Proton Mail send timeout
 * (`PROTON_SEND_TIMEOUT_MS`, 15s in `src/lib/server/proton-mail.ts`), for the
 * same reason as the checkout timer above: the browser clock starts when the
 * fetch is issued, so an equal or shorter client timeout could abort right as
 * the server returns success. Guarded by `contact-timeouts.unit.test.ts`.
 */
export const CONTACT_REQUEST_TIMEOUT_MS = 30_000

// The site's public inboxes. Contact and quote CTAs no longer link to these
// directly — they funnel into the opt-in contact form page — but the
// addresses remain the visible fallback on the contact page and the
// owner-inbox default (see src/lib/server/contact.ts).
export const EMAIL = 'contact@AdvancedDigitalMarketingLTDA.com'
export const PORTUGUESE_EMAIL = 'contato@AdvancedDigitalMarketingLTDA.com'

export const LINKS = [
  { to: '/', label: 'Home', jp: 'ホーム' },
  { to: '/about', label: 'About', jp: '概要' },
  { to: '/contact', label: 'Contact', jp: '連絡' },
]

export const JP = {
  brand: '先進デジタルマーケティング',
  heroRail: 'アドバンスト・デジタル・マーケティング / 答',
  seal: '答',
  platforms: '基盤',
  services: '業務',
  audit: '監査',
  build: '構築',
  compound: '複利',
  operator: '運営者',
  contact: '連絡',
  office: '所在地',
  navigate: '案内',
  goal: '目的',
  site: 'サイト',
  deadline: '期限',
} as const

/* ─── Page copy (centralized per repo guidelines) ─────────────────────── */

export type HomeService = { serviceId: ServiceId; jp: string; title: string; line: string; detail: string; tags: string[]; product: string }
export type HomeStep = { jp: string; title: string; text: string }
export type HomeReason = { mark: string; title: string; text: string }

export type HomeCopy = {
  kicker: string
  searchChanging: string
  hero: [string, string, string]
  heroSub: string
  book: string
  email: string
  whatsapp: string
  emailCta: string
  explore: string
  detailsSuffix: string
  servicesLabel: string
  servicesHeading: string
  serviceCta: string
  serviceFullPage: string
  services: HomeService[]
  processLabel: string
  processHeading: string
  steps: HomeStep[]
  portugueseSteps: HomeStep[]
  processCta: string
  processClosing: string
  trustCta: string
  trustClosing: string
  whyLabel: string
  whyHeading: string
  whyLead: string
  whyLeadStrong: string
  whyLeadAfter: string
  cityAlt: string
  reasons: HomeReason[]
  peopleLabel: string
  peopleHeading: string
  portraitAlt: string
  quote: string
  role: string
  bio: string[]
  write: string
  contactLabel: string
  contactHeading: string
  contactSub: string
}

export type AboutCopy = {
  operator: string
  hero: string
  portraitAlt: string
  background: string
  heading: string
  story: string[]
  capabilities: string
  capabilitiesHeading: string
  capabilityGroups: string[][]
  facts: [string, string][]
  contactHeading: string
  bookCall: string
  servicesLink: string
  whatsapp: string
}

export type ContactCopy = {
  label: string
  hero: string
  heroAccent: string
  intro: string
  office: string
  status: string
  notesLabel: string
  notesHeading: string
  notes: [string, string, string][]
  formCta: string
  formLabel: string
  formHeading: string
  formLead: string
  nameLabel: string
  namePlaceholder: string
  emailLabel: string
  emailPlaceholder: string
  consentLabel: string
  topicLabel: string
  messageLabel: string
  messagePlaceholder: string
  phoneLabel: string
  phonePlaceholder: string
  phoneHint: string
  smsGroupLabel: string
  smsMarketingTitle: string
  smsMarketingLabel: string
  smsTransactionalTitle: string
  smsTransactionalLabel: string
  termsAgree: string
  termsLink: string
  termsAnd: string
  privacyLink: string
  disclosureRates: string
  disclosureOptOut: string
  disclosureMore: string
  successSms: string
  submit: string
  submitting: string
  noscript: string
  successTitle: string
  successLead: string
  sentLead: string
  invalidName: string
  invalidEmail: string
  consentRequired: string
  termsRequired: string
  invalidPhone: string
  phoneRequired: string
  smsConsentRequired: string
  invalidSmsConsent: string
  invalidMessage: string
  genericError: string
  serverMisconfigured: string
  rateLimited: string
}

export type PageCopy = {
  home: HomeCopy
  about: AboutCopy
  contact: ContactCopy
}

/* ─── Page copy (centralized per repo guidelines) ─────────────────────── */
//
// Copy is declared ONCE per leaf with L(en, pt) / C(shared) from
// localized-copy.ts and resolved into the plain Record<Locale, PageCopy>
// below — two parallel locale literals are what the SonarCloud duplication
// gate flagged (7.9% > 3%).

const SEO_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('技術'),
  serviceId: C('technical-seo'),
  title: L('Technical SEO', 'SEO técnico e local'),
  line: L('The foundation everything else sits on.', 'Faça sua empresa aparecer nas buscas certas.'),
  detail: L(
    'Crawl architecture, Core Web Vitals, structured data and indexation control. We find what is holding your site back and fix it at the code level, where the problem actually lives.',
    'Google Perfil da Empresa, páginas de serviço e cidade, dados estruturados, Core Web Vitals, indexação e intenção local.',
  ),
  tags: [L('Site audit', 'Perfil da Empresa'), L('Schema markup', 'Páginas locais'), L('Speed engineering', 'Dados estruturados'), L('Log analysis', 'Indexação')],
  product: C('seo'),
}

const GEO_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('生成'),
  serviceId: C('geo'),
  title: L('GEO', 'GEO / visibilidade em respostas de IA'),
  line: L('Get cited by the answer engines.', 'Seja lembrado quando alguém perguntar.'),
  detail: L(
    'Generative Engine Optimization. We structure your content, entities and authority signals so ChatGPT, Perplexity and Google AI Overviews quote you by name when your buyers ask.',
    'Conteúdo, entidades, autoridade e FAQs estruturadas para ChatGPT, Perplexity e AI Overviews do Google — visibilidade em respostas de IA, não só nos resultados tradicionais.',
  ),
  tags: [L('Entity mapping', 'Entidades'), L('Answer-first content', 'Conteúdo para respostas'), L('Citation tracking', 'Monitoramento de citações'), C('llms.txt')],
  product: C('seo'),
}

const WEB_DEVELOPMENT_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('開発'),
  serviceId: C('web-development'),
  title: L('Web Development', 'Sites e landing pages'),
  line: L('Sites built with search foundations from the first commit.', 'Caminhos claros para WhatsApp e orçamento.'),
  detail: L(
    'Svelte and Astro builds where performance budgets, semantic HTML and structured data are requirements, not afterthoughts. Migrations planned around ranking risk — redirects, QA and monitoring built in.',
    'Páginas rápidas, mobile-first e com mensagem clara, construídas para transformar busca em conversa e pedido de orçamento.',
  ),
  tags: [L('Design and build', 'Mobile-first'), L('Headless CMS', 'Landing pages'), L('Safe migrations', 'Performance'), L('CRO iteration', 'Conversão')],
  product: C('website-development'),
}

const PAID_SEARCH_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('広告'),
  serviceId: C('paid-search'),
  title: L('Paid Search', 'Google Ads'),
  line: L('Buy the clicks you cannot win yet.', 'Acelere a demanda que ainda não é orgânica.'),
  detail: L(
    'Google Ads managed against the same keyword map as your organic strategy. One plan, two channels, no wasted spend while the organic work compounds.',
    'Google Ads alinhados à busca orgânica, à intenção local, às conversões e ao custo por oportunidade.',
  ),
  tags: [L('Account restructure', 'Google Ads'), L('Landing pages', 'Intenção local'), L('Feed optimization', 'Conversões'), L('Weekly reporting', 'Custo por oportunidade')],
  product: C('google-ads-management'),
}

const META_ADS_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('広告'),
  serviceId: C('meta-ads'),
  title: C('Meta Ads'),
  line: L('Buy attention while the organic work compounds.', 'Compre atenção enquanto o orgânico cresce.'),
  detail: L(
    'Facebook and Instagram campaigns run against the same keyword and conversion data as your organic strategy. One plan, every channel, no wasted spend.',
    'Campanhas no Facebook e Instagram alinhadas aos mesmos dados de palavras-chave e conversão da sua estratégia orgânica. Um plano, todos os canais, sem desperdício.',
  ),
  tags: [L('Audience targeting', 'Segmentação de públicos'), L('Creative testing', 'Testes de criativos'), L('Pixel and tracking', 'Pixel e rastreamento'), L('Weekly reporting', 'Relatórios semanais')],
  product: C('meta-ads-management'),
}

const SOCIAL_MEDIA_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('運用'),
  serviceId: C('social-media-management'),
  title: L('Social Media Management', 'Gestão de Redes Sociais'),
  line: L('Unlimited posts for one monthly price.', 'Posts ilimitados por um preço mensal.'),
  detail: L(
    'We create and manage your posts, with no limit on how many. Still images are included at no extra cost. Videos are extra: ask through the contact form and we price them separately.',
    'Criamos e gerenciamos seus posts, sem limite de quantidade. Imagens estáticas estão incluídas sem custo extra. Vídeos são um extra: peça pelo formulário de contato, com preço à parte.',
  ),
  tags: [L('Post creation', 'Criação de posts'), L('Post management', 'Gestão de posts'), L('Still images included', 'Imagens estáticas incluídas'), L('Videos on request', 'Vídeos sob consulta')],
  product: C('social-media-management'),
}

const CRM_SERVICES_CARD: CopySource<HomeService> = {
  jp: C('顧客'),
  serviceId: C('crm-management'),
  title: L('CRM Management', 'Gestão de CRM'),
  line: L('Free Frappe CRM setup, unlimited changes.', 'Implantação grátis do Frappe CRM, alterações ilimitadas.'),
  detail: CRM_SUMMARY,
  tags: [L('Free setup', 'Implantação grátis'), L('Unlimited changes', 'Alterações ilimitadas'), L('Unlimited configuration', 'Configurações ilimitadas'), L('Hosting included', 'Hospedagem incluída')],
  product: C('crm-management'),
}

type HomepageStepCopy = readonly [CopySource<string>, CopySource<string>]

function numberedHomepageSteps(...steps: HomepageStepCopy[]): CopySource<HomeStep[]> {
  return steps.map(([title, text], index) => ({
    jp: C(String(index + 1).padStart(2, '0')),
    title,
    text,
  }))
}

const PORTUGUESE_HOMEPAGE_STEPS = numberedHomepageSteps(
  [
    L('Diagnosis', 'Diagnóstico'),
    L(
      'We understand your business, goals, sales process and current results.',
      'Começamos com uma primeira reunião presencial para nos conhecermos e entendermos seu negócio, objetivos, processo comercial e resultados atuais, antes do diagnóstico.',
    ),
  ],
  [
    L('Plan', 'Plano'),
    L(
      'You receive clearly defined strategy, scope, investment, timelines and performance indicators.',
      'Você recebe estratégia, escopo, investimento, prazos e indicadores de desempenho claramente definidos.',
    ),
  ],
  [
    L('Secure contract', 'Contrato seguro'),
    L(
      'We formalize everything via GOV.BR, with two witnesses, separate notarial recognition and an issued invoice.',
      'Formalizamos tudo via GOV.BR, com duas testemunhas, reconhecimento notarial separado e emissão de Nota Fiscal.',
    ),
  ],
  [
    L('Implementation', 'Implementação'),
    L(
      'We configure measurement, campaigns and automations in accounts owned by your company.',
      'Configuramos mensuração, campanhas e automações em contas pertencentes à sua empresa.',
    ),
  ],
  [
    L('Optimization and growth', 'Otimização e crescimento'),
    L(
      'We track results, correct what does not work and increase investment only when the data justifies it.',
      'Acompanhamos os resultados, corrigimos o que não funciona e ampliamos o investimento somente quando os dados justificam.',
    ),
  ],
)

const PAGE_COPY_SOURCE: CopySource<PageCopy> = {
  home: {
    kicker: L('We design the answer.', 'SEO local · GEO · Sites que convertem'),
    searchChanging: L('Search is changing', 'A busca está mudando'),
    hero: [L('We make sure', 'Segurança para contratar.'), L('you get', 'Performance para'), L('found.', 'crescer.')],
    heroSub: L(
      'A São Paulo digital marketing agency helping US small businesses get found on Google and in AI answers.',
      'Você mantém o controle do negócio. Nós transformamos estratégia, tecnologia e dados em oportunidades comerciais mensuráveis.',
    ),
    book: INQUIRY_CTA,
    email: INQUIRY_CTA,
    whatsapp: L('Book via WhatsApp', 'Falar pelo WhatsApp'),
    emailCta: L(EMAIL, PORTUGUESE_EMAIL),
    explore: L('Explore services', 'Conheça os serviços'),
    detailsSuffix: L('details', 'detalhes'),
    servicesLabel: L('Services', 'Serviços'),
    servicesHeading: L('What we do', 'O que fazemos'),
    serviceCta: L('Start with this service', 'Começar com este serviço'),
    serviceFullPage: L('See the full page for', 'Veja a página completa de'),
    services: [SEO_SERVICES_CARD, GEO_SERVICES_CARD, WEB_DEVELOPMENT_SERVICES_CARD, PAID_SEARCH_SERVICES_CARD, META_ADS_SERVICES_CARD, SOCIAL_MEDIA_SERVICES_CARD, CRM_SERVICES_CARD],
    processLabel: L('Process', 'Processo'),
    processHeading: L('How it runs', 'Do primeiro contato ao crescimento'),
    // The English homepage reuses the service engagement flow; the Portuguese
    // homepage uses the trust-first five-step process from the approved copy.
    steps: TECHNICAL_SEO_STEPS,
    portugueseSteps: PORTUGUESE_HOMEPAGE_STEPS,
    processCta: L('Start with an audit', 'Conversar com um especialista'),
    processClosing: L('', 'Você mantém o controle. Nós cuidamos da performance.'),
    trustCta: L('Start with an audit', 'Identificar oportunidades de crescimento'),
    trustClosing: L('', 'Sem caixa-preta. Sem métricas vazias. Sem dependência da agência.'),
    whyLabel: L('Why us', 'Benefícios'),
    whyHeading: L('Run by a marketing engineer, priced by São Paulo.', 'Benefícios'),
    whyLead: L(
      'Most agencies sell you a retainer and staff it with whoever is free.',
      '',
    ),
    whyLeadStrong: L('We are an owner-operated digital marketing agency by design.', ''),
    whyLeadAfter: L(
      ' The audit, the code, the content system and the ad account are all run by the people you actually talk to.',
      '',
    ),
    cityAlt: L('São Paulo skyline rendered in ink and vermilion', 'Horizonte de São Paulo em tinta e vermelhão'),
    reasons: [
      {
        mark: C('壱'),
        title: L('Senior only', 'Saiba o que gera vendas'),
        text: L(
          'The person who audits your site is the person who writes the code. No handoffs, no account manager translating between you and the work.',
          'Acompanhe quais campanhas produzem contatos, oportunidades e clientes.',
        ),
      },
      {
        mark: C('弐'),
        title: L('AI search first', 'Elimine desperdícios'),
        text: L(
          'Most agencies bolt GEO onto an SEO retainer. We build for answer engines from day one, because that is where your buyers are going.',
          'Identificamos o que não funciona e direcionamos o orçamento para as melhores oportunidades.',
        ),
      },
      {
        mark: C('参'),
        title: L('US market, Brazil cost', 'Cresça com evidências'),
        text: L(
          'You work directly with the founder, on your hours and with US market experience, at São Paulo rates. Better work, lower burn, no timezone gymnastics.',
          'Aumentamos o investimento somente quando os dados demonstram potencial de retorno.',
        ),
      },
      {
        mark: C('終'),
        title: L('Everything in writing', 'Mantenha o controle'),
        text: L(
          'Scope, timelines, projected impact and the assumptions behind them. If we cannot put a number on it, we say so.',
          'Contas, dados e ativos permanecem com sua empresa durante toda a parceria.',
        ),
      },
    ],

    peopleLabel: L('People', 'Pessoas'),
    peopleHeading: L('Who you work with', 'Com quem você trabalha'),
    portraitAlt: L('Andrew Weilbacher, founder of Advanced Digital Marketing', 'Andrew Weilbacher, fundador da Advanced Digital Marketing'),
    quote: C('「検索の未来を、設計する。」'),
    role: L('Founder · Marketing Engineer', 'Fundador e operador'),
    bio: [
      L(
        'Andrew runs every engagement end to end: the audit, the architecture, the build and the reporting. Before founding Advanced Digital Marketing, he led engineering and growth work for US e-commerce and B2B service companies.',
        'Andrew conduz cada projeto do início ao fim a partir de São Paulo: auditoria, arquitetura, implementação e medição. Você fala diretamente com o fundador e engenheiro que executa o trabalho.',
      ),
      L(
        'He started the agency in São Paulo for one reason: senior engineering for search should not cost what US agencies charge.',
        'A Advanced Digital Marketing LTDA é uma empresa brasileira registrada no CNPJ, com operação direta para negócios que precisam gerar contatos nas buscas locais e nas respostas de IA.',
      ),
    ],
    write: L('Write to Andrew', 'Escreva para Andrew'),
    contactLabel: L('Contact', 'Contato'),
    contactHeading: L('Stop losing customers to the answer box.', 'Pare de perder clientes para quem aparece primeiro.'),
    contactSub: L(
      'One email starts it. We reply within one business day with next steps and a straight answer on whether we can help.',
      'Conte o que você vende, onde atende e o que precisa melhorar. A primeira resposta vem diretamente de quem vai analisar o trabalho.',
    ),
  },
  about: {
    operator: L('The operator', 'O operador'),
    hero: L(
      'Founder and operator of Advanced Digital Marketing LTDA. SEO engineer, web developer, and paid media practitioner.',
      'Fundador e operador da Advanced Digital Marketing LTDA, com atuação em SEO técnico, GEO, desenvolvimento web e mídia paga.',
    ),
    portraitAlt: L('Portrait of Andrew Philip Weilbacher', 'Retrato de Andrew Philip Weilbacher'),
    background: L('Background', 'Trajetória'),
    heading: L('One person, full stack, two markets.', 'Uma operação brasileira, da estratégia ao código.'),
    story: [
      L(
        'Andrew was born in the United States, built his early career between Pennsylvania and Florida, and now runs his agency from São Paulo, Brazil. Advanced Digital Marketing LTDA is a CNPJ-registered Brazilian company serving clients on both sides of the border.',
        'Andrew Philip Weilbacher é fundador e operador da Advanced Digital Marketing LTDA, empresa brasileira registrada no CNPJ e sediada em São Paulo. A ADM atende empresas no Brasil e nos Estados Unidos.',
      ),
      L(
        'His background is technical: search infrastructure, machine-learning-assisted ranking research, and agent-assisted web development. Strategy, implementation, and measurement come from the same desk.',
        'Na ADM, Andrew trabalha com SEO técnico, GEO, desenvolvimento web e mídia paga, acompanhando o trabalho do diagnóstico à implementação e à mensuração.',
      ),
      L(
        "The agency's edge is GEO: optimizing not only for Google's classic results, but for the AI answer engines that increasingly decide which businesses get mentioned at all.",
        'Este site apresenta o trabalho da ADM em português e inglês, e o formulário de contato confirma o e-mail informado. A ADM atende empresas diretamente e pode apoiar agências em projetos de busca e web.',
      ),
    ],
    capabilities: L('Capabilities', 'Capacidades'),
    capabilitiesHeading: L('The work stays connected.', 'O trabalho permanece conectado.'),
    capabilityGroups: [
      [
        L('Search', 'Busca'),
        L('Technical SEO', 'SEO técnico'),
        L('GEO and AI answer optimization', 'GEO e respostas de IA'),
        L('Topical authority mapping', 'Mapeamento de autoridade temática'),
        L('Structured data', 'Dados estruturados'),
      ],
      [L('Media', 'Mídia'), C('Google Ads'), L('Meta and LinkedIn', 'Anúncios Meta'), L('Creative testing systems', 'Mensuração de campanhas')],
      [
        L('Build', 'Desenvolvimento'),
        L('Web design and development', 'Sites e landing pages'),
        L('Modern headless stacks', 'Desempenho web'),
        L('Core Web Vitals', 'Automação com IA'),
        L('Analytics and measurement', 'Medição digital'),
      ],
    ],
    facts: [
      [C('Base'), C('São Paulo, BR')],
      [L('Markets', 'Mercados'), L('US + Brazil', 'Brasil e Estados Unidos')],
      [L('Structure', 'Estrutura'), L('Owner-operated', 'Operação conduzida pelo fundador')],
      [L('Entity', 'Empresa'), L('LTDA, CNPJ-registered', 'LTDA, registrada no CNPJ')],
    ],
    contactHeading: L('Work with the person who does the work.', 'Trabalhe com quem executa o trabalho.'),
    bookCall: INQUIRY_CTA,
    servicesLink: L('See all services', 'Ver todos os serviços'),
    whatsapp: L('Book via WhatsApp', 'Falar pelo WhatsApp'),
  },
  contact: {
    label: L('Contact', 'Contato'),
    hero: L('Open a', 'Abra um'),
    heroAccent: L('channel.', 'canal.'),
    intro: L(
      'Send your name and email, confirm your opt-in, and verify your address — the first reply comes straight from the person doing the work.',
      'Envie seu nome e e-mail, confirme seu consentimento e verifique seu endereço — a primeira resposta vem diretamente de quem vai analisar o trabalho.',
    ),
    office: L('Registered office', 'Sede registrada'),
    status: L('Channel: open', 'Canal: aberto'),
    notesLabel: L('What happens next', 'O que acontece agora'),
    notesHeading: L('Three steps, one inbox.', 'Três passos, uma caixa de entrada.'),
    notes: [
      [L('Submit', 'Enviar'), C('送信'), L('Your name and email, plus your explicit consent to be contacted.', 'Seu nome e e-mail, com seu consentimento explícito para ser contatado(a).')],
      [
        L('Verify', 'Verificar'),
        C('確認'),
        L(
          'We email you a confirmation link. Click it — this proves the address is yours and confirms the opt-in.',
          'Enviamos um link de confirmação por e-mail. Clique nele — isso prova que o endereço é seu e confirma o opt-in.',
        ),
      ],
      [
        L('Reply', 'Responder'),
        C('返信'),
        L('The verified request lands with the owner, who replies within one business day.', 'A solicitação verificada chega ao responsável, que responde em até um dia útil.'),
      ],
    ],
    formCta: L('Start the contact form', 'Abrir formulário de contato'),
    formLabel: L('Contact form', 'Formulário de contato'),
    formHeading: L('Send a message.', 'Envie uma mensagem.'),
    formLead: L(
      'Leave your name and email below. We confirm your opt-in by email, then reply within one business day.',
      'Deixe seu nome e e-mail abaixo. Confirmamos seu consentimento por e-mail e respondemos em até um dia útil.',
    ),
    nameLabel: L('Name', 'Nome'),
    namePlaceholder: L('Your name', 'Seu nome'),
    emailLabel: L('Email', 'E-mail'),
    emailPlaceholder: L('you@company.com', 'voce@empresa.com.br'),
    consentLabel: L(
      'I agree that Advanced Digital Marketing LTDA may use the details I provide to reply to my inquiry, and I consent to being contacted by email. I understand I can withdraw my consent at any time.',
      'Concordo que a Advanced Digital Marketing LTDA utilize os dados informados para responder à minha solicitação e consinto em ser contatado(a) por e-mail. Entendo que posso revogar meu consentimento a qualquer momento.',
    ),
    topicLabel: L('About', 'Sobre'),
    messageLabel: L('Message (optional)', 'Mensagem (opcional)'),
    messagePlaceholder: L('What do you need help with?', 'Com o que você precisa de ajuda?'),
    phoneLabel: L('Mobile number (optional)', 'Celular (opcional)'),
    phonePlaceholder: L('(555) 000-0000', '(11) 91234-5678'),
    phoneHint: L('Only needed if you tick an SMS box below.', 'Só é necessário se você marcar uma caixa de SMS abaixo.'),
    smsGroupLabel: L('Text messages (optional)', 'Mensagens de texto (opcional)'),
    smsMarketingTitle: L('Marketing messages', 'Mensagens de marketing'),
    smsMarketingLabel: L(
      'Digital marketing tips, new service announcements and special offers from Advanced Digital Marketing LTDA. Up to 4 msgs/month.',
      'Dicas de marketing digital, novos serviços e ofertas especiais da Advanced Digital Marketing LTDA. Até 4 mensagens por mês.',
    ),
    smsTransactionalTitle: L('Transactional messages', 'Mensagens transacionais'),
    smsTransactionalLabel: L(
      'Replies to your inquiry, call and meeting reminders, project updates and account alerts. Frequency depends on your activity.',
      'Respostas à sua solicitação, lembretes de chamadas e reuniões, atualizações de projetos e alertas de conta. A frequência depende da sua interação.',
    ),
    termsAgree: L('I have read and agree to the', 'Li e concordo com os'),
    termsLink: L('Terms of Service', 'Termos de Serviço'),
    termsAnd: L('and', 'e a'),
    privacyLink: L('Privacy Policy', 'Política de Privacidade'),
    disclosureRates: L(
      'Msg & data rates may apply. Message frequency varies by subscription type. You are not required to consent as a condition of purchase.',
      'Podem ser cobradas tarifas de mensagens e dados. A frequência varia conforme o tipo de inscrição. O consentimento não é condição para nenhuma compra.',
    ),
    disclosureOptOut: L(
      'Reply STOP at any time to opt out of all messages, or email {support} to stop one type only. Reply HELP for help.',
      'Responda STOP a qualquer momento para cancelar todas as mensagens, ou escreva para {support} para cancelar apenas um tipo. Responda HELP para obter ajuda.',
    ),
    disclosureMore: L('For more information, see our', 'Para mais informações, consulte nossos'),
    successSms: L(
      'Once you confirm, we will text {phone} only the message types you ticked. Reply STOP to opt out, HELP for help.',
      'Depois da confirmação, enviaremos para {phone} apenas os tipos de mensagem que você marcou. Responda STOP para cancelar, HELP para ajuda.',
    ),
    submit: L('Send my inquiry', 'Enviar solicitação'),
    submitting: L('Sending…', 'Enviando…'),
    noscript: L(
      'JavaScript is off: the form still works — submitting sends your request directly and you will see the server response on this page.',
      'JavaScript está desativado: o formulário continua funcionando — o envio é feito diretamente e a resposta do servidor aparece nesta página.',
    ),
    successTitle: L('Check your inbox.', 'Verifique sua caixa de entrada.'),
    successLead: L(
      'We sent a confirmation link to {email}. Click it to verify your address and complete your request. The link expires in {hours} hours.',
      'Enviamos um link de confirmação para {email}. Clique nele para verificar seu endereço e concluir sua solicitação. O link expira em {hours} horas.',
    ),
    sentLead: L(
      'We sent a confirmation link to the address you submitted. Click it to verify your address and complete your request — the link expires in 72 hours.',
      'Enviamos um link de confirmação para o endereço informado. Clique nele para verificar seu endereço e concluir sua solicitação — o link expira em 72 horas.',
    ),
    invalidName: L('Enter your name (max 100 characters).', 'Informe seu nome (máximo de 100 caracteres).'),
    invalidEmail: L('Enter a valid email address.', 'Informe um e-mail válido.'),
    consentRequired: L('Please tick the box to confirm you agree to be contacted.', 'Marque a caixa para confirmar que você concorda em ser contatado(a).'),
    termsRequired: L(
      'Please tick the box to confirm you agree to the Terms of Service and Privacy Policy.',
      'Marque a caixa para confirmar que você concorda com os Termos de Serviço e a Política de Privacidade.',
    ),
    invalidPhone: L(
      'Enter a valid mobile number, for example (555) 000-0000 or +1 555 000 0000.',
      'Informe um celular válido com DDD, por exemplo (11) 91234-5678 ou +55 11 91234-5678.',
    ),
    phoneRequired: L('Enter your mobile number to receive text messages.', 'Informe seu celular para receber mensagens de texto.'),
    invalidSmsConsent: L(
      'Your text message choices could not be read. Please tick the SMS boxes again.',
      'Não foi possível ler suas escolhas de mensagens de texto. Marque as caixas de SMS novamente.',
    ),
    smsConsentRequired: L(
      'Tick an SMS box to receive text messages, or clear the mobile number.',
      'Marque uma caixa de SMS para receber mensagens de texto ou apague o número de celular.',
    ),
    invalidMessage: L('Keep your message to 1,000 characters.', 'Escreva uma mensagem de até 1.000 caracteres.'),
    genericError: L('Could not send your request. Please try again.', 'Não foi possível enviar sua solicitação. Tente novamente.'),
    serverMisconfigured: L('The contact form is not configured yet. Please try again later.', 'O formulário de contato ainda não está configurado. Tente novamente mais tarde.'),
    rateLimited: L('Too many attempts. Please try again in a few minutes.', 'Muitas tentativas. Aguarde alguns minutos e tente novamente.'),
  },
}

export const PAGE_COPY: Record<Locale, PageCopy> = {
  'en-US': resolveCopy<PageCopy>(PAGE_COPY_SOURCE, 'en-US'),
  'pt-BR': resolveCopy<PageCopy>(PAGE_COPY_SOURCE, 'pt-BR'),
}

const TECHNICAL_SEO_UI_SOURCE = {
  eyebrow: L('Services / Technical SEO', 'Serviços / SEO técnico'),
  seeOptions: L('See the options', 'Ver as opções'),
  workflowLabel: L('How it works', 'Como funciona'),
  workflowHeading: L('Two weeks to a clear plan', 'Duas semanas até um plano claro'),
  diagnose: L('Diagnose', 'Diagnosticar'),
  diagnoseDetail: L('We crawl your site and read your logs.', 'Rastreamos seu site e lemos seus logs.'),
  agree: L('Agree', 'Combinar'),
  agreeDetail: L('You approve the plan and the price.', 'Você aprova o plano e o preço.'),
  verify: L('Fix and check', 'Corrigir e conferir'),
  verifyDetail: L('We ship each fix and test it live.', 'Publicamos cada correção e testamos no ar.'),
  onPage: L('On this page', 'Nesta página'),
  scope: L('What is included', 'O que está incluído'),
  deliverables: L('What you receive', 'O que você recebe'),
  pricing: L('Options & pricing', 'Opções e valores'),
  faqs: L('FAQs', 'Perguntas frequentes'),
  symptoms: L('Problems', 'Problemas'),
  beforeWork: L('Getting started', 'Para começar'),
  questions: L('Questions', 'Perguntas'),
  contact: L('Contact', 'Contato'),
}

const CORE_WEB_VITALS_UI_SOURCE = {
  ...TECHNICAL_SEO_UI_SOURCE,
  eyebrow: L('Technical SEO / Core Web Vitals', 'SEO técnico / Core Web Vitals'),
  seeOptions: L('See the price', 'Ver o valor'),
  workflowHeading: L('Test, fix, test again', 'Testar, corrigir e testar de novo'),
  diagnoseDetail: L('Andrew finds what slows your pages down.', 'Andrew descobre o que deixa suas páginas lentas.'),
  agreeDetail: L('You approve the changes.', 'Você aprova as mudanças.'),
  verifyDetail: L('He ships the fixes and tests them live.', 'Ele publica as correções e testa no ar.'),
  pricing: L('Price', 'Valor'),
  symptoms: L('Signs', 'Sinais'),
}

type TechnicalSeoUiCopy = { [K in keyof typeof TECHNICAL_SEO_UI_SOURCE]: string }

const technicalSeoUiCopy = (source: CopySource<TechnicalSeoUiCopy>): Record<Locale, TechnicalSeoUiCopy> => ({
  'en-US': resolveCopy<TechnicalSeoUiCopy>(source, 'en-US'),
  'pt-BR': resolveCopy<TechnicalSeoUiCopy>(source, 'pt-BR'),
})

/** Labels of the pages that share the technical SEO layout. */
export const TECHNICAL_SEO_UI_COPY = {
  'technical-seo': technicalSeoUiCopy(TECHNICAL_SEO_UI_SOURCE),
  'core-web-vitals': technicalSeoUiCopy(CORE_WEB_VITALS_UI_SOURCE),
}
export type TechnicalSeoPageId = keyof typeof TECHNICAL_SEO_UI_COPY
