import { describe, expect, it } from 'vitest'
import { PAGE_COPY } from './constants'
import { contactTopic } from './contact-topic'
import { LOCALES } from './locale'
import { SERVICE_CONTENT } from './services'

describe('contactTopic', () => {
  it.each(LOCALES)('names every service option on %s', (locale) => {
    const options = Object.values(SERVICE_CONTENT[locale]).flatMap((service) => service.options)
    for (const option of options) expect(contactTopic(locale, option.subject), option.subject).toBe(option.topic)
  })

  it('names a home page service in the page language, whichever language the link came from', () => {
    PAGE_COPY['en-US'].home.services.forEach((service, index) => {
      const portuguese = PAGE_COPY['pt-BR'].home.services[index]
      expect(contactTopic('pt-BR', service.title)).toBe(portuguese.title)
      expect(contactTopic('en-US', portuguese.title)).toBe(service.title)
    })
  })

  it('shows nothing for a subject the site never sends', () => {
    for (const subject of [undefined, '', 'You won a prize', 'toString']) expect(contactTopic('en-US', subject)).toBeUndefined()
  })
})
