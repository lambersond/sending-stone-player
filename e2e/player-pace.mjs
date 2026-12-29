// A suite's presses, no faster in one spot than a player's. For half a second after a menu is
// chosen from, a dialog opens or closes, a tab slides along as it's chosen, or a line comes in
// under a row's name or goes, the sheet takes no second tap in the same spot on something else, as
// it may be the first one's own (items 190 and 217, use-no-second-tap.ts). A script presses the
// next thing within a tenth of that, and now and then the layout has put it just there. So a
// locator's press waits, where the page's last one was in its spot and put to something else, until
// that half second is over.
//
// A press made at a point, by `mouse.click` or `touchscreen.tap`, waits for nothing: that is how a
// suite taps twice in one spot. env.mjs, which every suite imports, brings this to them.
import { chromium } from 'playwright'

/** In each page, before its own scripts: how long until a press on an element is no second one. */
function watchPresses() {
  // More than the sheet's own half second, and its 24 pixels.
  const AGAIN = 600
  const SPOT = 30
  let last
  addEventListener('click', ({ target, detail, clientX: x, clientY: y }) => {
    if (detail) last = { on: target, x, y, at: performance.now() }
  }, true)
  // Those moving it as it comes in, as a side panel slides from the screen's edge.
  const slides = on => document.getAnimations()
    .filter(({ transitionProperty: moves, effect }) => /^trans(form|late)$/.test(moves) && effect.target.contains(on))
  globalThis.untilNoSecondPress = async (on, at) => {
    if (!last || last.on.contains(on) || on.contains(last.on)) return 0
    // It's pressed where it comes to rest, so its spot is that one, not where it is on its way.
    await Promise.allSettled(slides(on).map(({ finished }) => finished))
    const { x, y, width, height } = on.getBoundingClientRect()
    const across = x + (at?.x ?? width / 2) - last.x
    const down = y + (at?.y ?? height / 2) - last.y
    return Math.hypot(across, down) < SPOT ? Math.max(0, last.at + AGAIN - performance.now()) : 0
  }
}

/** Has every locator's press wait first where it must, given any one of them. */
function pace(locator) {
  const kind = Object.getPrototypeOf(locator)
  if (kind.paced) return
  kind.paced = true
  for (const name of ['click', 'tap', 'check', 'uncheck', 'setChecked']) {
    const press = kind[name]
    kind[name] = async function (...args) {
      const { position, timeout } = args.at(-1) ?? {}
      // What can't be asked, such as a page on its way to another, is left for the press to say.
      const left = await this
        .evaluate((on, at) => globalThis.untilNoSecondPress?.(on, at) ?? 0, position, { timeout })
        .catch(() => 0)
      if (left > 0) await new Promise(resolve => setTimeout(resolve, left))
      return press.apply(this, args)
    }
  }
}

const launch = chromium.launch.bind(chromium)
chromium.launch = async (...how) => {
  const browser = await launch(...how)
  const make = browser.newContext.bind(browser)
  browser.newContext = async (...options) => {
    const view = await make(...options)
    await view.addInitScript(watchPresses)
    const open = view.newPage.bind(view)
    view.newPage = async () => {
      const page = await open()
      pace(page.locator('html'))
      return page
    }
    return view
  }
  return browser
}
