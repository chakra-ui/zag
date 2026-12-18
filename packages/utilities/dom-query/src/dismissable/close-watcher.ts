import { noop } from "@zag-js/utils/functions"
import { addDomEvent } from "../event"
import { globalStore } from "../global-store"
import { isAndroid } from "../platform"
import { Timeout } from "../timeout"
import { getDismissDetails } from "./dismiss-reason"
import { layerStack, type Layer } from "./layer-stack"

interface CloseWatcher extends EventTarget {
  destroy(): void
}

type CloseWatcherWindow = Window & { CloseWatcher?: new () => CloseWatcher }

interface WatcherEntry {
  watcher: CloseWatcher
  stop: VoidFunction
}

// One watcher per window, shared by every copy of dom-query: watchers made without a user activation between them
// share a group, and one Back closes a whole group
const shared = globalStore("close-watcher@1", () => ({
  entries: new WeakMap<Window, WatcherEntry>(),
}))

function topMostWatched(win: Window): Layer | undefined {
  const layers = layerStack.layers
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]
    if (layer.closeWatcher && layer.node.ownerDocument.defaultView === win) return layer
  }
  return undefined
}

function destroyWatcher(win: Window) {
  const entry = shared.entries.get(win)
  if (!entry) return
  shared.entries.delete(win)
  entry.stop()
  entry.watcher.destroy()
}

function createWatcher(win: CloseWatcherWindow) {
  const Watcher = win.CloseWatcher
  // Android only: on desktop a watcher also hears Escape, which the layers already handle
  if (!Watcher || !isAndroid()) return

  let watcher: CloseWatcher
  try {
    watcher = new Watcher()
  } catch {
    return
  }

  // The browser makes an Escape keydown no one prevented a close request too. The layers have answered it, so a
  // refused Escape mustn't come back as Back. A timeout spans the keypress: microtasks run before its default action
  const escaping = Timeout.create()
  const stopEscape = addDomEvent(
    win,
    "keydown",
    (event) => {
      if (event.key === "Escape") escaping.start(0, noop)
    },
    { capture: true },
  )

  shared.entries.set(win, {
    watcher,
    stop() {
      stopEscape()
      escaping.cancel()
    },
  })

  // `cancel`, not `close`: the browser destroys the watcher before `close`, so only here can it be kept
  watcher.addEventListener("cancel", (event) => {
    if (escaping.isActive()) {
      // Kept if it can be; otherwise `close` makes a new one
      event.preventDefault()
      return
    }
    const layer = topMostWatched(win)
    if (!layer) return
    const details = getDismissDetails("close-watcher", event)
    // A page may refuse only once the user has interacted since the last refusal; otherwise it closes, like `<dialog>`
    if (event.cancelable && layer.isDismissable && !layer.isDismissable(details)) {
      event.preventDefault()
      return
    }
    layer.dismiss(details)
  })

  watcher.addEventListener("close", () => {
    const entry = shared.entries.get(win)
    if (entry?.watcher === watcher) {
      shared.entries.delete(win)
      entry.stop()
    }
    // The layer may close after this, as with a controlled `open`; sync once it has
    queueMicrotask(() => syncCloseWatcher(win))
  })
}

/** Keeps one close watcher in `win` while a layer there closes on Back */
export function syncCloseWatcher(win: Window | null) {
  if (!win) return
  const wanted = !!topMostWatched(win)
  const current = shared.entries.get(win)
  if (wanted && !current) createWatcher(win)
  if (!wanted && current) destroyWatcher(win)
}
