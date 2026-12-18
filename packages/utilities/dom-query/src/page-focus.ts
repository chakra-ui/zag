import { addGlobalEvent } from "./event"
import { Timeout } from "./timeout"

/**
 * Calls `fn(false)` when the user leaves the page and `fn(true)` when they come back. Moving focus between the page
 * and its same-origin frames isn't leaving.
 */
export function trackPageFocus(win: Window, fn: (focused: boolean) => void): VoidFunction {
  const topDoc = getTopWindow(win).document
  const blurTimer = Timeout.create()

  // Focus moving into a frame also blurs the window it left, so check once focus has settled
  const onBlur = () => {
    blurTimer.start(0, () => {
      if (!topDoc.hasFocus()) fn(false)
    })
  }

  const onFocus = () => fn(true)

  const cleanups = getPageWindows(win).flatMap((pageWin) => [
    addGlobalEvent(pageWin, "blur", onBlur),
    addGlobalEvent(pageWin, "focus", onFocus),
  ])

  return () => {
    blurTimer.cancel()
    cleanups.forEach((cleanup) => cleanup())
  }
}

// `frameElement` is null once the parent is cross-origin
function getTopWindow(win: Window) {
  let current = win
  while (current.frameElement && current.parent !== current) current = current.parent
  return current
}

// Found when tracking starts, so frames added later aren't watched
function getPageWindows(win: Window) {
  const windows: Window[] = []

  const collect = (current: Window) => {
    windows.push(current)
    for (let i = 0; i < current.frames.length; i++) {
      const frame = current.frames[i]
      if (frame && isSameOrigin(frame)) collect(frame)
    }
  }

  collect(getTopWindow(win))
  return windows
}

function isSameOrigin(win: Window) {
  try {
    return !!win.document
  } catch {
    return false
  }
}
