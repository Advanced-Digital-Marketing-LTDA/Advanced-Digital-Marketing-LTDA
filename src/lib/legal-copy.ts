/**
 * Terms of Service and Privacy Policy copy, declared once per leaf with
 * L(en, pt) / C(shared) and resolved per locale (see localized-copy.ts).
 *
 * Both documents cover the contact form's SMS program, so the SMS facts
 * (program name, message types, frequency, HELP/STOP) come from the same
 * constants the form shows.
 */
import { longDate } from './long-date'
import { EMAIL, PORTUGUESE_EMAIL } from './constants'
import type { LegalPageId } from './legal-routes'
import type { Locale } from './locale'
import { C, L, resolveCopy, type CopySource } from './localized-copy'

export type LegalSection = { heading: string; paragraphs: string[] }

export type LegalCopy = {
  label: string
  title: string
  updated: string
  intro: string
  sections: LegalSection[]
}

/** Last revision of each document (ISO date shown on the page). */
export const LEGAL_UPDATED: Record<LegalPageId, string> = { terms: '2026-12-26', privacy: '2026-12-30' }

/** Support inbox named in the HELP instructions, per locale. */
export const SMS_SUPPORT_EMAIL: Record<Locale, string> = {
  'en-US': EMAIL,
  'pt-BR': PORTUGUESE_EMAIL,
}

const updatedLine = (page: LegalPageId) =>
  L(`Last updated ${longDate('en-US', LEGAL_UPDATED[page])}`, `Última atualização em ${longDate('pt-BR', LEGAL_UPDATED[page])}`)

const SMS_PROGRAM_SECTION: CopySource<LegalSection> = {
  heading: L('SMS Terms', 'Termos de SMS'),
  paragraphs: [
    L(
      'Program name: Advanced Digital Marketing LTDA SMS. You join only by entering your mobile number and ticking one or both SMS boxes on our contact form. Each box is optional, neither is ticked for you, and you are not required to consent as a condition of purchase.',
      'Nome do programa: Advanced Digital Marketing LTDA SMS. Você só participa ao informar seu celular e marcar uma ou as duas caixas de SMS no nosso formulário de contato. Cada caixa é opcional, nenhuma vem marcada e o consentimento não é condição para nenhuma compra.',
    ),
    L(
      'Marketing messages: digital marketing tips, new service announcements and special offers from Advanced Digital Marketing LTDA, up to 4 messages per month.',
      'Mensagens de marketing: dicas de marketing digital, novos serviços e ofertas especiais da Advanced Digital Marketing LTDA, até 4 mensagens por mês.',
    ),
    L(
      'Transactional messages: replies to your inquiry, call and meeting reminders, project updates and account alerts. How often you receive them depends on your activity with us.',
      'Mensagens transacionais: respostas à sua solicitação, lembretes de chamadas e reuniões, atualizações de projetos e alertas de conta. A frequência depende da sua interação conosco.',
    ),
    L('Message and data rates may apply. Message frequency varies by subscription type.', 'Podem ser cobradas tarifas de mensagens e dados. A frequência varia conforme o tipo de inscrição.'),
    L(
      'Reply STOP to any message to opt out of all messages, or contact us to opt out of one type only. After STOP you receive one final message confirming the opt-out. Reply HELP for help, or email {support}.',
      'Responda STOP a qualquer mensagem para cancelar todas as mensagens, ou fale conosco para cancelar apenas um tipo. Após o cancelamento você recebe uma última mensagem de confirmação. Responda HELP para obter ajuda, ou escreva para {support}.',
    ),
    L('Carriers are not liable for delayed or undelivered messages.', 'As operadoras não se responsabilizam por mensagens atrasadas ou não entregues.'),
  ],
}

const NO_SHARING_PARAGRAPH = L(
  'Mobile information will not be shared with third parties or affiliates for marketing or promotional purposes. Text messaging originator opt-in data and consent will not be shared with any third parties, except the providers that deliver the messages or host our records for us.',
  'As informações de celular não serão compartilhadas com terceiros ou afiliados para fins de marketing ou promoção. Os dados de consentimento para mensagens de texto não serão compartilhados com terceiros, exceto com os fornecedores que entregam as mensagens ou hospedam nossos registros para nós.',
)

const CONTACT_SECTION: CopySource<LegalSection> = {
  heading: L('Contact', 'Contato'),
  paragraphs: [
    C('Advanced Digital Marketing LTDA · CNPJ 68.425.709/0001-72'),
    C('Av. Paulista, 777, andar 15, conj. 15, sala 3408 · São Paulo, SP · 01311-914 · Brasil'),
    L('Email: {support}', 'E-mail: {support}'),
  ],
}

const LEGAL_COPY_SOURCE: CopySource<Record<LegalPageId, LegalCopy>> = {
  terms: {
    label: L('Legal', 'Jurídico'),
    title: L('Terms of Service', 'Termos de Serviço'),
    updated: updatedLine('terms'),
    intro: L(
      'These terms apply to advanceddigitalmarketingltda.com, its contact form and the SMS messages you can choose to receive from Advanced Digital Marketing LTDA. By using the site or the form you agree to them. Advanced Digital Marketing LTDA is the brand name we registered for our SMS messages.',
      'Estes termos se aplicam ao site advanceddigitalmarketingltda.com, ao seu formulário de contato e às mensagens SMS que você pode optar por receber da Advanced Digital Marketing LTDA. Ao usar o site ou o formulário, você concorda com eles. Advanced Digital Marketing LTDA é o nome de marca que registramos para nossas mensagens SMS.',
    ),
    sections: [
      {
        heading: L('Using the site', 'Uso do site'),
        paragraphs: [
          L(
            'The content on this site is for information. Proposals, prices and scopes are agreed in writing for each engagement; paid services bought through checkout follow the terms shown at checkout.',
            'O conteúdo deste site é informativo. Propostas, preços e escopos são acordados por escrito para cada contratação; serviços pagos pelo checkout seguem os termos exibidos no checkout.',
          ),
          L(
            'Do not use the contact form to send unlawful content, to submit someone else’s details, or to send automated or bulk requests.',
            'Não use o formulário de contato para enviar conteúdo ilícito, informar dados de outra pessoa ou fazer envios automatizados ou em massa.',
          ),
        ],
      },
      {
        heading: L('How we build websites', 'Como construímos sites'),
        paragraphs: [
          L(
            'Every website we build runs on Astro, a web framework that sends mostly finished HTML to the browser and loads JavaScript only where a page needs it. We use it so pages load fast, reach near-perfect Core Web Vitals (Google’s measures of loading speed, responsiveness and visual stability) and are easy to use on phones and computers.',
            'Todo site que construímos usa o Astro, um framework web que envia ao navegador HTML praticamente pronto e carrega JavaScript só onde a página precisa. Nós o usamos para que as páginas carreguem rápido, alcancem Core Web Vitals quase perfeitos (as métricas do Google para velocidade de carregamento, resposta e estabilidade visual) e sejam fáceis de usar no celular e no computador.',
          ),
          L(
            'You manage your website in TinaCMS, the content management system behind it. It does the job WordPress does, with a simpler editor: you build pages by dragging and dropping sections, and you edit the text, images and pages of your site yourself. Every website plan includes this access.',
            'Você administra seu site no TinaCMS, o sistema de gestão de conteúdo por trás dele. Ele faz o trabalho do WordPress com um editor mais simples: você monta páginas arrastando e soltando seções e edita os textos, as imagens e as páginas do seu site por conta própria. Todos os planos de site incluem esse acesso.',
          ),
          L(
            'Apps are a separate product with their own plans. We build them in Svelte, a framework that compiles to small, fast code. You can choose Next.js instead at a higher monthly price, because it is more complex to build and maintain. The New Screens and Design Changes app plans have an optional add-on, billed monthly with the plan, that lets you add new features to your app freely.',
            'Apps são um produto separado, com planos próprios. Nós os construímos em Svelte, um framework que compila para um código pequeno e rápido. Você pode escolher Next.js por um preço mensal maior, porque ele é mais complexo de construir e manter. Os planos de app com Novas Telas e com Mudanças de Design têm um adicional opcional, cobrado mensalmente junto com eles, que permite adicionar novas funcionalidades ao seu app livremente.',
          ),
        ],
      },
      {
        heading: L('1-year plans', 'Planos de 1 ano'),
        paragraphs: [
          L(
            'A 1-year plan runs for 12 months from your first payment, and we charge your card every month. Except as set out under Refunds, if you cancel before the 12 months end, the remaining months become due in full. Month-to-month plans have no minimum term. In a package, these terms apply only to the services that checkout lists with a 1-year minimum term.',
            'O plano de 1 ano dura 12 meses a partir do primeiro pagamento, com cobrança mensal no cartão. Exceto como previsto em Reembolsos, se você cancelar antes do fim dos 12 meses, os meses restantes passam a ser devidos por inteiro. Os planos mês a mês não têm prazo mínimo. Em um pacote, estas condições valem apenas para os serviços que o checkout indica com prazo mínimo de 1 ano.',
          ),
        ],
      },
      {
        heading: L('Refunds', 'Reembolsos'),
        paragraphs: [
          L(
            'If you buy online as an individual consumer in Brazil, you can cancel within 7 days of your purchase and we refund the full amount you paid. You agree that we can start work during those 7 days. If we complete all the services you contracted in that time, we do not give a refund. If you cancel a 1-year plan or package this way within those 7 days, the remaining months do not become due. This refund does not apply to the charge for the remaining months when you end a 1-year plan or package after those 7 days.',
            'Se você comprar online como consumidor pessoa física no Brasil, pode cancelar em até 7 dias após a compra, e nós devolvemos o valor total pago. Você concorda que podemos começar o trabalho durante esses 7 dias. Se concluirmos todos os serviços contratados nesse prazo, não haverá reembolso. Se você cancelar um plano ou pacote de 1 ano dessa forma dentro desses 7 dias, os meses restantes não passam a ser devidos. Esse reembolso não se aplica à cobrança dos meses restantes quando você encerra um plano ou pacote de 1 ano depois desses 7 dias.',
          ),
        ],
      },
      {
        heading: L('Contact form', 'Formulário de contato'),
        paragraphs: [
          L(
            'When you submit the form we email you a confirmation link. Your request reaches us only after you click it. Email consent, SMS consent and agreement to these terms are separate choices on the form.',
            'Ao enviar o formulário, mandamos um link de confirmação por e-mail. Sua solicitação só chega até nós depois que você clica nele. O consentimento por e-mail, o consentimento por SMS e a concordância com estes termos são escolhas separadas no formulário.',
          ),
        ],
      },
      SMS_PROGRAM_SECTION,
      {
        heading: L('Privacy', 'Privacidade'),
        paragraphs: [
          L('Our Privacy Policy explains what we collect and how we use it.', 'Nossa Política de Privacidade explica o que coletamos e como usamos.'),
          NO_SHARING_PARAGRAPH,
        ],
      },
      {
        heading: L('Changes', 'Alterações'),
        paragraphs: [
          L(
            'We may update these terms. The date at the top shows the latest version. Material changes to the SMS program are announced by text to current subscribers.',
            'Podemos atualizar estes termos. A data no topo indica a versão mais recente. Mudanças relevantes no programa de SMS são avisadas por mensagem aos inscritos.',
          ),
        ],
      },
      CONTACT_SECTION,
    ],
  },
  privacy: {
    label: L('Legal', 'Jurídico'),
    title: L('Privacy Policy', 'Política de Privacidade'),
    updated: updatedLine('privacy'),
    intro: L(
      'This policy explains what Advanced Digital Marketing LTDA collects through advanceddigitalmarketingltda.com and its contact form, how we use it and the choices you have. Advanced Digital Marketing LTDA is the brand name we registered for our SMS messages.',
      'Esta política explica o que a Advanced Digital Marketing LTDA coleta pelo site advanceddigitalmarketingltda.com e pelo formulário de contato, como usamos esses dados e quais escolhas você tem. Advanced Digital Marketing LTDA é o nome de marca que registramos para nossas mensagens SMS.',
    ),
    sections: [
      {
        heading: L('What we collect', 'O que coletamos'),
        paragraphs: [
          L(
            'From the contact form: your name, email address, the service you asked about, your message, if you write one, and, if you opt in to SMS, your mobile number and which message types you agreed to, with the time of each consent.',
            'Pelo formulário de contato: seu nome, e-mail, o serviço sobre o qual perguntou, sua mensagem, se escrever uma, e, se optar por SMS, seu número de celular e os tipos de mensagem que aceitou, com o horário de cada consentimento.',
          ),
          L(
            'From checkout: the services you choose and your email address. You enter your card and billing details on Stripe’s own checkout page; we never see or store your card number.',
            'Pelo checkout: os serviços que você escolhe e seu e-mail. Você informa os dados do cartão e de cobrança na página de checkout da própria Stripe; nunca vemos nem guardamos o número do seu cartão.',
          ),
          L(
            'From your visit: your IP address, used briefly to limit repeated form submissions; your country, which Cloudflare works out from your IP address and we use to suggest the Portuguese site; and a cookie that remembers your language.',
            'Da sua visita: seu endereço IP, usado por pouco tempo para limitar envios repetidos do formulário; seu país, que a Cloudflare identifica pelo endereço IP e que usamos para sugerir o site em português; e um cookie que guarda seu idioma.',
          ),
        ],
      },
      {
        heading: L('How we use it', 'Como usamos'),
        paragraphs: [
          L(
            'To reply to your inquiry, to send the messages you agreed to, to deliver services you buy, and to keep the form safe from abuse.',
            'Para responder à sua solicitação, enviar as mensagens que você aceitou, prestar os serviços que você contratar e proteger o formulário contra abusos.',
          ),
        ],
      },
      {
        heading: L('Legal basis (LGPD)', 'Base legal (LGPD)'),
        paragraphs: [
          L(
            'Under Brazil’s General Data Protection Law (LGPD, Law 13.709/2018), Advanced Digital Marketing LTDA is the controller of your personal data. We rely on your consent for SMS and marketing messages; on the steps needed to answer your inquiry and perform the contract for services you buy; on our legal obligations for payment and tax records; and on our legitimate interest for protecting the form from abuse, remembering your language and suggesting the site’s language.',
            'Nos termos da Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018), a Advanced Digital Marketing LTDA é a controladora dos seus dados pessoais. Usamos como base o seu consentimento para mensagens SMS e de marketing; os procedimentos necessários para responder à sua solicitação e executar o contrato dos serviços que você contratar; o cumprimento de obrigações legais para registros de pagamento e fiscais; e o nosso legítimo interesse para proteger o formulário contra abusos, lembrar seu idioma e sugerir o idioma do site.',
          ),
        ],
      },
      {
        heading: L('SMS and your mobile number', 'SMS e seu número de celular'),
        paragraphs: [
          L(
            'We text you only for the message types you ticked: marketing (up to 4 messages per month) and transactional (frequency depends on your activity). Message and data rates may apply. Reply STOP to opt out at any time, or HELP for help.',
            'Enviamos SMS apenas dos tipos que você marcou: marketing (até 4 mensagens por mês) e transacionais (frequência conforme sua interação). Podem ser cobradas tarifas de mensagens e dados. Responda STOP para cancelar a qualquer momento, ou HELP para obter ajuda.',
          ),
          L(
            'We do not sell or share your SMS opt-in data or personal information with third parties for marketing purposes.',
            'Não vendemos nem compartilhamos seus dados de consentimento para SMS ou suas informações pessoais com terceiros para fins de marketing.',
          ),
          NO_SHARING_PARAGRAPH,
        ],
      },
      {
        heading: L('Who processes it for us', 'Quem processa os dados para nós'),
        paragraphs: [
          L(
            'Proton Mail sends our emails, Twilio sends our text messages, Stripe handles payments, Cloudflare carries our site’s traffic and tells us each visitor’s country, and Contabo hosts our server. They process your details only to provide those services to us. We keep contact form details in our own CRM, which runs on Frappe software on that server in France. We do not sell your personal information.',
            'O Proton Mail envia nossos e-mails, a Twilio envia nossas mensagens de texto, a Stripe processa pagamentos, a Cloudflare transporta o tráfego do site e nos informa o país de cada visitante, e a Contabo hospeda nosso servidor. Eles tratam seus dados apenas para nos prestar esses serviços. Guardamos os dados do formulário de contato em nosso próprio CRM, que usa o software Frappe nesse servidor na França. Não vendemos suas informações pessoais.',
          ),
          L(
            'These providers process data outside Brazil, including in France and the United States.',
            'Esses fornecedores tratam dados fora do Brasil, inclusive na França e nos Estados Unidos.',
          ),
        ],
      },
      {
        heading: L('How long we keep it', 'Por quanto tempo guardamos'),
        paragraphs: [
          L(
            'We keep contact form details and SMS consent records until you ask us to delete them or withdraw your consent. We keep payment records for as long as Brazilian tax law requires.',
            'Guardamos os dados do formulário de contato e os registros de consentimento para SMS até você pedir a exclusão ou revogar seu consentimento. Guardamos os registros de pagamento pelo prazo exigido pela legislação tributária brasileira.',
          ),
        ],
      },
      {
        heading: L('Your choices and rights', 'Suas escolhas e direitos'),
        paragraphs: [
          L(
            'You can withdraw any consent at any time: reply STOP to texts, or email us. You can ask to see, correct or delete the details we hold about you, as the Brazilian LGPD and applicable US state laws allow.',
            'Você pode revogar qualquer consentimento a qualquer momento: responda STOP às mensagens ou escreva para nós. Você pode pedir acesso, correção ou exclusão dos seus dados, conforme a LGPD.',
          ),
          L(
            'Under Article 18 of the LGPD you can also ask us to confirm whether we process your data; anonymize, block or delete data that is unnecessary or processed unlawfully; port your data to another provider; delete data processed with your consent; tell you which companies we share it with; and explain what happens if you refuse consent.',
            'Pelo artigo 18 da LGPD, você também pode pedir que confirmemos se tratamos seus dados; que anonimizemos, bloqueemos ou eliminemos dados desnecessários ou tratados em desconformidade com a lei; a portabilidade dos seus dados a outro fornecedor; a eliminação dos dados tratados com seu consentimento; informações sobre as empresas com quem os compartilhamos; e informações sobre a possibilidade de não dar consentimento e suas consequências.',
          ),
          L(
            'Send any privacy request to {support} and we will answer it. You can also file a complaint with Brazil’s National Data Protection Authority (ANPD).',
            'Envie qualquer solicitação sobre privacidade para {support} e nós responderemos. Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).',
          ),
        ],
      },
      CONTACT_SECTION,
    ],
  },
}

/** Resolved legal copy with the locale's support inbox filled in. */
export function legalCopy(page: LegalPageId, locale: Locale): LegalCopy {
  const copy = resolveCopy<LegalCopy>(LEGAL_COPY_SOURCE[page], locale)
  const support = SMS_SUPPORT_EMAIL[locale]
  return {
    ...copy,
    sections: copy.sections.map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs.map((paragraph) => paragraph.replaceAll('{support}', support)),
    })),
  }
}
