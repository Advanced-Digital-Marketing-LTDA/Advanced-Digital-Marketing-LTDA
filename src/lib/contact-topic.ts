import { PAGE_COPY } from './constants'
import { LOCALES, type Locale } from './locale'
import { SERVICE_CONTENT, SERVICE_PAGE_IDS } from './services'

/**
 * What a `?subject=` on the contact page is about, in the page's language: a
 * service option's topic, or a home page service title. Undefined for any other
 * text, so a crafted link cannot put its own words on the page.
 */
export function contactTopic(locale: Locale, subject: string | undefined): string | undefined {
  if (!subject) return undefined
  const option = SERVICE_PAGE_IDS.flatMap((id) => SERVICE_CONTENT[locale][id].options).find((candidate) => candidate.subject === subject)
  if (option) return option.topic

  const serviceId = LOCALES.flatMap((candidate) => PAGE_COPY[candidate].home.services).find((service) => service.title === subject)?.serviceId
  return PAGE_COPY[locale].home.services.find((service) => service.serviceId === serviceId)?.title
}
