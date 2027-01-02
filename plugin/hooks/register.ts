import type { Register } from 'claude-code'

import { LOOK, over } from './look'

export const register: Register = on => {
  // True while the theme that stands is another mod's.
  let isTaken = false

  on('theme.set', ($, e, next) => {
    isTaken = true

    return next(over(e))
  })

  // Another mod going back to the app's own look goes back to Winter.
  on('theme.clear', async $ => {
    const value = await $.theme.set(LOOK)
    isTaken = false // the set above went through this mod's own hook too

    return { value }
  })

  on('session.start', async ($, e, next) => {
    const started = await next(e)

    // A theme another mod has set by now already went through the hook above. Setting it again would make this mod its
    // owner, and Peacock for Claude draws its pet only in a theme of its own.
    if (!isTaken) {
      await $.theme.set(LOOK)
      isTaken = false
    }

    return started
  })
}
