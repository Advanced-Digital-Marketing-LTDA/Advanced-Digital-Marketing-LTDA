import { portfolioProject } from '$lib/server/portfolio'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = ({ url }) => ({ content: portfolioProject(url.pathname) })
