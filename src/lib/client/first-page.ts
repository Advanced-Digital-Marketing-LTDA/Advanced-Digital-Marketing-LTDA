/**
 * The inline script in app.html marks a freshly opened page as `first-page`,
 * which lets `.late-layout` in app.css work. Going back to a page restores its
 * scroll position and needs real heights, so the mark goes at the first move
 * to another page of the site.
 */
export function leaveFirstPage(classes: Pick<DOMTokenList, 'remove'>, willUnload: boolean): void {
  if (!willUnload) classes.remove('first-page')
}
