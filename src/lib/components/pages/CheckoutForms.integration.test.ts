/**
 * Guards the two checkout forms (SubscribeSection, PlanPricing) on
 * both locales: they show the amounts Stripe charges and payment copy that
 * names Stripe. The forms submit through `fetchCheckoutUrl`, which only
 * posts to /api/checkout/stripe (see src/lib/client/checkout.unit.test.ts).
 */
import { describe, expect, it } from 'vitest'
import { render } from 'svelte/server'
import SubscribeSection from './SubscribeSection.svelte'
import PlanPricing from './PlanPricing.svelte'

const MERCADO_PAGO = /mercado ?pago/i

/** Every displayed price cell and the total of a rendered form. */
function priceCells(body: string): string[] {
  return [...body.matchAll(/<span class="sub-price"><b>([^<]*)<\/b>|<div class="sub-total"[^>]*>\s*<span>[^<]*<\/span>\s*<b>([^<]*)</g)].map(
    (match) => match[1] ?? match[2],
  )
}

describe('SubscribeSection (Stripe, USD)', () => {
  it('pt-BR shows USD amounts and Portuguese Stripe copy', () => {
    const { body } = render(SubscribeSection, { props: { locale: 'pt-BR', preselect: ['seo-content', 'conversion-tracking'] } })
    expect(body).toContain('<b>Conteúdo SEO</b>')
    expect(body).toContain('<b>$400.00</b>')
    expect(body).toContain('<b>$500.00</b>')
    expect(body).toMatch(/<span>Total mensal<\/span>\s*<b>\$900\.00<small>\/mês<\/small><\/b>/)
    expect(body).toContain('Você paga pelo Stripe, em dólares americanos (USD).')
    expect(body).toContain('Assinar com Stripe')
    expect(body).toContain('Você conclui o pagamento no ambiente seguro do Stripe.')
    const prices = priceCells(body)
    expect(prices.length).toBeGreaterThan(1)
    for (const price of prices) expect(price).toMatch(/^\$[\d,]+\.\d{2}$/)
    expect(body).not.toMatch(MERCADO_PAGO)
  })

  it('pt-BR shows the US$ ad-spend label and minimum for an ads service', () => {
    const { body } = render(SubscribeSection, { props: { locale: 'pt-BR', preselect: ['paid-search'] } })
    expect(body).toContain('Investimento mensal em anúncios (US$)')
    expect(body).toContain('10% do investimento, mínimo de US$ 100')
    expect(body).toContain('<b>$100.00</b>')
  })

  it('en-US keeps its USD amounts and Stripe copy', () => {
    const { body } = render(SubscribeSection, { props: { locale: 'en-US', preselect: ['seo-content', 'conversion-tracking'] } })
    expect(body).toMatch(/<span>Monthly total<\/span>\s*<b>\$900\.00<small>\/mo<\/small><\/b>/)
    expect(body).toContain('Subscribe with Stripe')
    expect(body).not.toMatch(MERCADO_PAGO)
  })
})

describe('PlanPricing (Stripe, page currency)', () => {
  it.each([
    { locale: 'en-US' as const, product: 'website' as const, prices: ['$50', '$100', '$150'] },
    { locale: 'en-US' as const, product: 'app' as const, prices: ['$150', '$200', '$250'] },
    { locale: 'pt-BR' as const, product: 'website' as const, prices: ['R$\u00A0290', 'R$\u00A0580', 'R$\u00A0870'] },
    { locale: 'pt-BR' as const, product: 'app' as const, prices: ['R$\u00A0870', 'R$\u00A01.160', 'R$\u00A01.450'] },
  ])('$locale $product plans open on the 1-year prices', ({ locale, product, prices }) => {
    const { body } = render(PlanPricing, { props: { locale, product } })
    // The crossed-out month-to-month price comes first; the charged price is last.
    const shown = [...body.matchAll(/<p class="opt-price">([\s\S]*?)<\/p>/g)].map((match) =>
      match[1].match(/(?:R\$\u00A0|\$)[\d.,]+/g)?.at(-1),
    )
    expect(shown).toEqual(prices)
  })
})
