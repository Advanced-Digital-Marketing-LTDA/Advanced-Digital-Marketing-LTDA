/**
 * The Menu button is on screen before the scripts that make it work. Until
 * then, the inline script in app.html notes a tap on it. Nav calls this once it
 * can open the menu: it ends the noting and says whether a tap is waiting.
 */
export function takeEarlyMenuTap(root: Pick<HTMLElement, 'dataset'>): boolean {
  const tapped = 'menuTapped' in root.dataset
  root.dataset.menuReady = ''
  delete root.dataset.menuTapped
  return tapped
}
