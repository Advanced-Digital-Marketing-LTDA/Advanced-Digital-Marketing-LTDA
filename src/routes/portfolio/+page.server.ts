import { portfolioIndex } from '$lib/server/portfolio'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = () => ({ content: portfolioIndex('en-US') })
