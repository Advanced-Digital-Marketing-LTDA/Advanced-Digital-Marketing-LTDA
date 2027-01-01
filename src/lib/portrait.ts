import w640 from '$lib/assets/andrew-new-640.webp'
import w800 from '$lib/assets/andrew-new-800.webp'
import w1024 from '$lib/assets/andrew-new-1024.webp'

/** The founder portrait (andrew-new.jpg), resized so each screen downloads only the pixels it shows. */
export const portrait = {
  src: w1024,
  srcset: `${w640} 640w, ${w800} 800w, ${w1024} 1024w`,
}
