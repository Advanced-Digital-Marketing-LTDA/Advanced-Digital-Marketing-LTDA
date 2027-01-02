/** The section being read: the index of the last heading, in page order, whose
 *  top has reached `line`; -1 above the first one. */
export function currentSection(tops: number[], line: number): number {
  const ahead = tops.findIndex((top) => top > line)
  return ahead === -1 ? tops.length - 1 : ahead - 1
}
