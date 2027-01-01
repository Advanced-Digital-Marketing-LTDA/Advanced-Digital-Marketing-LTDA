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
  const [heading, ...lines] = own.split('\n').map((line) => line.trim())
  if (!heading) throw new Error(`Portfolio copy has a part without a heading: ${own.trim()}`)
  const part: CopyPart = { heading, copy: [], points: [], links: [], pictures: [], parts: nested.map((text) => parsePart(text, deeper)) }
  for (const line of lines.filter(Boolean)) addLine(part, line)
  return part
}

/** The only entry of a list that must hold exactly one. */
export function single<T>(entries: readonly T[], what: string): T {
  if (entries.length !== 1) throw new Error(`Portfolio copy needs exactly one ${what}, found ${entries.length}`)
  return entries[0]
}

/** Refuses copy a page has no place for, so nothing written is left off the page. */
export function onlyUses(part: CopyPart, ...fields: Exclude<keyof CopyPart, 'heading'>[]): CopyPart {
  const shown = new Set<string>(['heading', ...fields])
  const extra = Object.entries(part).filter(([field, entries]) => !shown.has(field) && entries.length > 0).map(([field]) => field)
  if (extra.length > 0) throw new Error(`The page cannot show the ${extra.join(', ')} under ${part.heading}`)
  return part
}

/** Links that lead to an address. A picture written without its ! reads as a link to the picture's name. */
export function addressed(links: Link[]): Link[] {
  const broken = links.find(({ href }) => !/^(https:\/\/|[/#])/.test(href))
  if (broken) throw new Error(`The link ${broken.label} needs an address, not ${broken.href}`)
  return links
}

/** A page's search title and description, its two-line heading, and its copy. The last part closes the page. */
export function portfolioCopy(page: PortfolioProjectId | 'index', locale: Locale) {
  const file = `../../content/portfolio/${page}.${locale}.md`
  if (!Object.hasOwn(FILES, file)) throw new Error(`Portfolio copy file ${file} is missing`)
  const source = FILES[file]
  const head = /^title: (.+)\ndescription: (.+)\n\n# (.+) \| (.+)\n/.exec(source)
  if (!head) throw new Error(`Portfolio page ${page} (${locale}) needs a title, a description and a two-line heading`)
  const [matched, title, description, first, second] = head
  const { parts, ...opening } = parsePart(`${first} ${second}\n${source.slice(matched.length)}`)
  const closing = parts.at(-1)
  if (!closing) throw new Error(`Portfolio page ${page} (${locale}) needs a closing part`)
  onlyUses(closing, 'copy', 'links')
  return {
    title,
    description,
    heading: [first, second],
    summary: single(opening.copy, 'summary'),
    opening,
    parts: parts.slice(0, -1),
    closing: { heading: closing.heading, copy: closing.copy, next: single(addressed(closing.links), 'closing link') },
  }
}
