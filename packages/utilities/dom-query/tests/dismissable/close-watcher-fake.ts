/**
 * The browser's close watcher manager, ported from WebKit's `CloseWatcherManager.cpp` and Firefox's
 * `dom/closewatcher`, which both follow the HTML spec: watchers made with no user activation between them share a
 * group, one close request closes the newest group, and `cancel` is cancelable only while a user activation is left
 * to spend.
 */
export function installCloseWatcherFake(win: Window & { CloseWatcher?: unknown }) {
  let groups: FakeCloseWatcher[][] = []
  let allowedNumberOfGroups = 1
  let nextUserInteractionAllowsNewGroup = true
  let historyActionActivation = false
  const events: string[] = []

  class FakeCloseWatcher extends EventTarget {
    static count = 0
    readonly name = `watcher${++FakeCloseWatcher.count}`
    runningCancelAction = false

    constructor() {
      super()
      if (groups.length < allowedNumberOfGroups) groups.push([this])
      else groups[groups.length - 1].push(this)
      nextUserInteractionAllowsNewGroup = true
    }

    get active() {
      return groups.some((group) => group.includes(this))
    }

    requestToClose(requireHistoryActionActivation: boolean) {
      if (!this.active || this.runningCancelAction) return true
      const cancelable =
        !requireHistoryActionActivation || (groups.length < allowedNumberOfGroups && historyActionActivation)
      const cancel = new Event("cancel", { cancelable })
      this.runningCancelAction = true
      this.dispatchEvent(cancel)
      this.runningCancelAction = false
      events.push(`${this.name} cancel[cancelable=${cancelable}]`)
      if (cancel.defaultPrevented) {
        historyActionActivation = false
        return false
      }
      this.close()
      return true
    }

    requestClose() {
      this.requestToClose(false)
    }

    close() {
      if (!this.active) return
      this.destroy()
      events.push(`${this.name} close`)
      this.dispatchEvent(new Event("close"))
    }

    destroy() {
      groups = groups.map((group) => group.filter((watcher) => watcher !== this)).filter((group) => group.length)
    }
  }

  const original = win.CloseWatcher
  win.CloseWatcher = FakeCloseWatcher

  return {
    /** What the browser recorded, in WPT's format */
    events,
    /** The watchers still active, oldest first */
    watchers: () => groups.flat(),
    groups: () => groups.map((group) => group.map((watcher) => watcher.name)),
    /** A user activation, like a tap */
    activate() {
      historyActionActivation = true
      if (nextUserInteractionAllowsNewGroup) allowedNumberOfGroups++
      nextUserInteractionAllowsNewGroup = false
    },
    /** Android's Back. Returns whether a watcher took it; if not, the page goes back */
    back() {
      if (!groups.length) return false
      for (const watcher of [...groups[groups.length - 1]].reverse()) {
        if (!watcher.requestToClose(true)) break
      }
      if (allowedNumberOfGroups > 1) allowedNumberOfGroups--
      return true
    },
    /** A keydown, whose default action for an Escape no one prevented is a close request */
    keydown(key: string) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
      win.document.dispatchEvent(event)
      if (key === "Escape" && !event.defaultPrevented) this.back()
      return event
    },
    restore() {
      win.CloseWatcher = original
    },
  }
}
