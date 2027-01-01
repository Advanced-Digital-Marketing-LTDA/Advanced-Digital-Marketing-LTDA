/** Screenshots of the projects, each saved as WebP at the widths the pages show. */
const FILES = import.meta.glob<string>('../../assets/portfolio/*.webp', { eager: true, query: '?url', import: 'default' })

const DESKTOP = { width: 1440, height: 900, widths: [480, 800, 1200, 1800] }
const TERMINAL = { width: 1440, height: 640, widths: [480, 800, 1200, 1800] }
const PHONE = { width: 390, height: 844, widths: [320, 560] }

const PICTURES = {
  'lippincott-home': DESKTOP,
  'lippincott-phone': PHONE,
  'island-life-home': DESKTOP,
  'island-life-quote': DESKTOP,
  'island-life-phone': PHONE,
  'island-time-home': DESKTOP,
  'island-time-quote': { width: 390, height: 460, widths: [320, 560] },
  'island-time-phone': PHONE,
  'taffeta-home': DESKTOP,
  'taffeta-phone': PHONE,
  'adm-home': DESKTOP,
  'adm-pricing': DESKTOP,
  'adm-phone': PHONE,
  'moderaty-home': DESKTOP,
  'moderaty-queue': DESKTOP,
  'moderaty-phone': PHONE,
  'finder-home': DESKTOP,
  'finder-phone': PHONE,
  // Frappe CRM's own screenshots, cropped, from github.com/frappe/crm (.github/screenshots, AGPL-3.0).
  'crm-call': { width: 1442, height: 812, widths: [480, 800, 1200, 1800] },
  'crm-leads': { width: 742, height: 600, widths: [480, 800, 1200] },
  'seo-run': TERMINAL,
  'seo-report': DESKTOP,
  'test-lock-refusal': TERMINAL,
}

type PictureId = keyof typeof PICTURES

type Picture = { src: string; srcset: string; width: number; height: number; alt: string }

function pictureFile(id: PictureId, width: number): string {
  const file = FILES[`../../assets/portfolio/${id}-${width}.webp`]
  if (!file) throw new Error(`Portfolio picture ${id} has no ${width}px file`)
  return file
}

const isPictureId = (id: string): id is PictureId => Object.hasOwn(PICTURES, id)

export function picture({ id, alt }: { id: string; alt: string }): Picture {
  if (!isPictureId(id)) throw new Error(`Unknown portfolio picture ${id}`)
  const { width, height, widths } = PICTURES[id]
  const files = widths.map((size) => ({ file: pictureFile(id, size), size }))
  return { src: files[files.length - 1].file, srcset: files.map(({ file, size }) => `${file} ${size}w`).join(', '), width, height, alt }
}
