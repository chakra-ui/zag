import { globalStore } from "../global-store"

export interface LiveRegionOptions {
  /**
   * `polite` waits for the screen reader to finish; `assertive` interrupts it
   * @default "polite"
   */
  level: "polite" | "assertive"
  /**
   * The document to add the region to
   * @default document
   */
  document?: Document | undefined
  /**
   * Where to add the region. Inside a modal dialog, pass an element in the dialog, since screen readers
   * can ignore regions outside it.
   * @default document.body
   */
  root?: HTMLElement | null | (() => HTMLElement | null) | undefined
  /**
   * How long to wait before announcing, in ms. `announce()` can override it
   * @default 0
   */
  delay?: number | undefined
  /**
   * How long an announcement stays in the region before it's cleared, in ms
   * @default 7000
   */
  timeout?: number | undefined
  /**
   * Whether to show each announcement on screen too
   * @default false
   */
  debug?: boolean | undefined
}

export type LiveRegion = ReturnType<typeof createLiveRegion>

// one region per level: a polite announcer must not inherit an assertive
// region left behind by another machine on the page
const getId = (level: string) => `__live-region-${level}__`

const DEBUG_ID = "__live-region-debug__"
const DEBUG_STYLES =
  "position:fixed;inset-inline:0;bottom:0;z-index:2147483647;padding:12px 16px;background:black;color:white;font-size:14px;line-height:20px;text-align:center;pointer-events:none;"

// how long an announcement is left in the DOM. it has been read by then, and
// keeping it makes stale text readable as page content long afterwards
const CLEAR_DELAY = 7000

/**
 * How long a cleared region stays empty before the next message, so the change is noticed
 */
const MIN_DELAY = 100

/**
 * How long a new region waits before its first message, since Safari VoiceOver can miss earlier changes
 */
const INITIAL_DELAY = 200

const HIDDEN_STYLES: Partial<CSSStyleDeclaration> = {
  border: "0",
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  height: "1px",
  margin: "-1px",
  overflow: "hidden",
  padding: "0",
  position: "absolute",
  width: "1px",
  whiteSpace: "nowrap",
  wordWrap: "normal",
}

const { readyAt, users, writers } = globalStore("live-region@2", () => ({
  // when each shared region can first be announced into
  readyAt: new WeakMap<Element, number>(),
  // instances sharing each region id, so one destroying it doesn't remove it from the others.
  // Kept per document rather than on the element, since the element can be removed and recreated
  users: new WeakMap<Document, Map<string, number>>(),
  // the instance whose message each region holds, so one can't clear another's newer message
  writers: new WeakMap<Element, object>(),
}))

function getUsers(doc: Document) {
  let map = users.get(doc)
  if (!map) users.set(doc, (map = new Map()))
  return map
}

export function createLiveRegion(opts: Partial<LiveRegionOptions> = {}) {
  const {
    level = "polite",
    document: doc = document,
    root,
    delay: _delay = 0,
    timeout = CLEAR_DELAY,
    debug = false,
  } = opts

  const win = doc.defaultView ?? window
  const getParent = () => (typeof root === "function" ? root() : root) ?? doc.body
  const ID = getId(level)

  let announceTimer: number | undefined
  let clearTimer: number | undefined
  let destroyed = false
  const self = {}

  // Screen readers only announce a change to a region they already know about,
  // so the region is created up front and kept.
  function getRegion() {
    const parent = getParent()
    let region = doc.getElementById(ID)

    if (!region) {
      region = doc.createElement("span")
      region.id = ID
      region.dataset.liveAnnouncer = "true"
      region.setAttribute("aria-live", level)
      region.setAttribute("aria-atomic", "true")
      region.setAttribute("role", level === "assertive" ? "alert" : "status")
      Object.assign(region.style, HIDDEN_STYLES)
    }

    // a moved region is new to screen readers too
    if (region.parentElement !== parent) {
      parent.appendChild(region)
      readyAt.set(region, Date.now() + INITIAL_DELAY)
    }

    return region
  }

  function getDebugRegion() {
    if (!debug) return

    let debugRegion = doc.getElementById(DEBUG_ID)
    if (debugRegion) return debugRegion

    debugRegion = doc.createElement("div")
    debugRegion.id = DEBUG_ID
    debugRegion.dataset.liveAnnouncerDebug = "true"
    debugRegion.setAttribute("aria-hidden", "true")
    debugRegion.style.cssText = DEBUG_STYLES
    getParent().appendChild(debugRegion)

    return debugRegion
  }

  /**
   * Cancels the pending announcement, if any.
   */
  function cancel() {
    win.clearTimeout(announceTimer)
    announceTimer = undefined
  }

  /**
   * Announces the message after `delay`, replacing this instance's pending announcement.
   */
  function announce(message: string, delay = _delay) {
    const region = getRegion()

    cancel()
    win.clearTimeout(clearTimer)

    // empty it first so re-announcing the same message is still a change
    region.textContent = ""

    announceTimer = win.setTimeout(
      () => {
        announceTimer = undefined
        if (!region.isConnected) return
        region.textContent = message
        writers.set(region, self)

        const debugRegion = getDebugRegion()
        if (debugRegion) {
          debugRegion.textContent = message
          writers.set(debugRegion, self)
        }

        if (message) clearTimer = win.setTimeout(clear, timeout)
      },
      Math.max(delay, MIN_DELAY, (readyAt.get(region) ?? 0) - Date.now()),
    )
  }

  // only empties a region that still holds this instance's message
  function clearOwn(el: HTMLElement | null) {
    if (!el || writers.get(el) !== self) return
    el.textContent = ""
    writers.delete(el)
  }

  /**
   * Cancels the pending announcement and empties the region, unless another instance has announced since.
   */
  function clear() {
    cancel()
    win.clearTimeout(clearTimer)
    clearOwn(doc.getElementById(ID))
    clearOwn(doc.getElementById(DEBUG_ID))
  }

  /**
   * Cancels pending work, and removes the region once no other instance uses it.
   */
  function destroy() {
    cancel()
    win.clearTimeout(clearTimer)

    if (destroyed) return
    destroyed = true

    const counts = getUsers(doc)
    const count = Math.max((counts.get(ID) ?? 1) - 1, 0)
    if (count > 0) {
      counts.set(ID, count)
      return
    }

    counts.delete(ID)
    doc.getElementById(ID)?.remove()
    if (debug) doc.getElementById(DEBUG_ID)?.remove()
  }

  // the region has to exist well before the first announcement
  getRegion()
  const counts = getUsers(doc)
  counts.set(ID, (counts.get(ID) ?? 0) + 1)

  return {
    announce,
    cancel,
    clear,
    destroy,
    toJSON() {
      return "live-region"
    },
  }
}
