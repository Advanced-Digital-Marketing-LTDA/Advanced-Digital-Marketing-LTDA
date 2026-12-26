<script lang="ts">
  import type { StripeCompletionState } from '$lib/server/stripe-completion'
  import { LOCALE_ROUTES, type Locale } from '$lib/locale'
  import { L, resolveCopy, type CopySource } from '$lib/localized-copy'
  import StatusHero from './StatusHero.svelte'

  let { data, locale }: { data: StripeCompletionState; locale: Locale } = $props()

  type ResultCopy = Record<'jp' | 'kicker' | 'thanks' | 'subject' | 'reference' | 'home' | 'contact', string> & {
    outcomes: Record<StripeCompletionState['state'], { headline: string; text: string }>
  }
  const UNVERIFIED = {
    headline: L('could not be confirmed.', 'não pôde ser confirmado.'),
    text: L(
      'We could not confirm your payment. Please try again or contact us.',
      'Não conseguimos confirmar seu pagamento. Tente novamente ou entre em contato conosco.',
    ),
  }
  const COPY: CopySource<ResultCopy> = {
    jp: L('支払い', '契約'),
    kicker: L('Payment', 'Pagamento'),
    thanks: L('Thank you', 'Obrigado'),
    // Subject and headline read as one sentence.
    subject: L('Your payment', 'Seu pagamento'),
    reference: L('Payment reference', 'Referência do pagamento'),
    home: L('Back to home', 'Voltar ao início'),
    contact: L('Contact us', 'Fale conosco'),
    outcomes: {
      confirmed: {
        headline: L('was approved.', 'foi aprovado.'),
        text: L(
          'Your payment was approved by Stripe. We will start your project — you will receive the next steps by email.',
          'O Stripe aprovou seu pagamento. Vamos começar seu projeto e enviaremos os próximos passos por e-mail.',
        ),
      },
      payment_pending: {
        headline: L('is being processed.', 'está sendo processado.'),
        text: L(
          'Your payment is being processed by Stripe. As soon as the confirmation arrives, we will start your project — you will receive the next steps by email.',
          'O Stripe está processando seu pagamento. Assim que a confirmação chegar, começaremos seu projeto e enviaremos os próximos passos por e-mail.',
        ),
      },
      payment_unconfirmed: {
        headline: L('was not confirmed.', 'não foi confirmado.'),
        text: L(
          'Your payment was not confirmed by Stripe. If you tried to pay and were redirected here, please try again or contact us.',
          'O Stripe não confirmou seu pagamento. Se você tentou pagar e voltou para cá, tente novamente ou entre em contato conosco.',
        ),
      },
      rate_limited: {
        headline: L('could not be confirmed right now.', 'não pôde ser confirmado agora.'),
        text: L(
          'Too many verification attempts from your connection. Please wait a few minutes and refresh.',
          'Recebemos muitas tentativas de verificação da sua conexão. Aguarde alguns minutos e atualize a página.',
        ),
      },
      missing: UNVERIFIED,
      error: UNVERIFIED,
    },
  }

  let copy = $derived(resolveCopy<ResultCopy>(COPY, locale))
  let outcome = $derived(copy.outcomes[data.state])
  /** The session of an approved or processing payment. */
  let paidSession = $derived(data.state === 'confirmed' || data.state === 'payment_pending' ? data.sessionId : undefined)
</script>

<StatusHero
  jp={copy.jp}
  backdrop={locale === 'en-US' ? '完了' : undefined}
  kicker={copy.kicker}
  opener={paidSession ? copy.thanks : undefined}
  heading={[copy.subject, outcome.headline]}
  text={outcome.text}
  detail={paidSession ? `${copy.reference}: ${paidSession}` : undefined}
  links={[
    { to: LOCALE_ROUTES.home[locale], label: copy.home },
    { to: LOCALE_ROUTES.contact[locale], label: copy.contact },
  ]}
/>
