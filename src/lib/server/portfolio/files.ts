/** The portfolio's copy and picture files. Vite reads these patterns from the source text, so they stand apart from the logic. */
export const COPY_FILES = import.meta.glob<string>('../../content/portfolio/*.md', { eager: true, query: '?raw', import: 'default' })
export const PICTURE_FILES = import.meta.glob<string>('../../assets/portfolio/*.webp', { eager: true, query: '?url', import: 'default' })
