import { describe, expect, it } from 'vitest'
import { caseStudiesForService } from './case-studies'
import { SERVICE_IDS } from './services'

describe('caseStudiesForService', () => {
  it('finds a study for GEO and technical SEO, and none for a service without results', () => {
    expect(caseStudiesForService('en-US', 'geo')).not.toHaveLength(0)
    expect(caseStudiesForService('en-US', 'technical-seo')).not.toHaveLength(0)
    expect(caseStudiesForService('en-US', 'meta-ads')).toHaveLength(0)
  })

  it.each(SERVICE_IDS)('returns no study for %s in Portuguese', (service) => {
    expect(caseStudiesForService('pt-BR', service)).toHaveLength(0)
  })
})
