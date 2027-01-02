/** Reads the portfolio copy: one Markdown file per page and language, rendered on the server only. */
import type { Locale } from '../../locale'
import type { PortfolioProjectId } from '../../portfolio-routes'

const FILES = import.meta.glob<string>('../../content/portfolio/*.md', { eager: true, query: '?raw', import: 'default' })

type Link = { label: string; href: string }

/** A heading with the copy under it, up to the next heading of its level. */
export type CopyPart = {
  heading: string
  copy: string[]
  points: { lead: string; text: string }[]
  links: Link[]
  pictures: { alt: string; id: string }[]
  parts: CopyPart[]
}

/** Every line is a whole paragraph, list point, link or picture. */
function addLine(part: CopyPart, line: string): void {
  const point = /^- \*\*(.+?)\*\* (.+)$/.exec(line)
  const target = /^(!?)\[(.+)\]\((\S+)\)$/.exec(line)
  if (point) part.points.push({ lead: point[1], text: point[2] })
  else if (target?.[1]) part.pictures.push({ alt: target[2], id: target[3] })
  else if (target) part.links.push({ label: target[2], href: target[3] })
  else if (/^[-![#*]/.test(line)) throw new Error(`Portfolio copy has a line it cannot read: ${line}`)
  else part.copy.push(line)
}

/** A page has parts, and a part can have its own. Any deeper heading is a line that cannot be read. */
const PART_HEADINGS = [/^## /m, /^### /m]

export function parsePart(source: string, [partHeading, ...deeper] = PART_HEADINGS): CopyPart {
  const [own, ...nested] = partHeading ? source.split(partHeading) : [source]
  const [heading, ...lines] = own.split('\n').map((line) => line.trim()).filter(Boolean)
  const part: CopyPart = { heading, copy: [], points: [], links: [], pictures: [], parts: nested.map((text) => parsePart(text, deeper)) }
  for (const line of lines) addLine(part, line)
  return part
}

/** The only entry of a list that must hold exactly one. */
export function single<T>(entries: readonly T[], what: string): T {
  if (entries.length !== 1) throw new Error(`Portfolio copy needs exactly one ${what}, found ${entries.length}`)
  return entries[0]
}

/** A page's search title and description, its two-line heading, and its copy. The last part closes the page. */
export function portfolioCopy(page: PortfolioProjectId | 'index', locale: Locale) {
  const source = FILES[`../../content/portfolio/${page}.${locale}.md`]
  const head = /^title: (.+)\ndescription: (.+)\n\n# (.+) \| (.+)\n/.exec(source)
  if (!head) throw new Error(`Portfolio page ${page} (${locale}) needs a title, a description and a two-line heading`)
  const [matched, title, description, first, second] = head
  const { parts, ...opening } = parsePart(`${first} ${second}\n${source.slice(matched.length)}`)
  const closing = parts.at(-1)
  if (!closing) throw new Error(`Portfolio page ${page} (${locale}) needs a closing part`)
  return {
    title,
    description,
    heading: [first, second],
    summary: single(opening.copy, 'summary'),
    opening,
    parts: parts.slice(0, -1),
    closing: { heading: closing.heading, copy: closing.copy, next: single(closing.links, 'closing link') },
  }
}
