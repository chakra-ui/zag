// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { lockScroll } from "../../src/scroll-lock"

const platform = vi.hoisted(() => ({ ios: false }))
vi.mock("../../src/platform", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../src/platform")>()),
  isIos: () => platform.ios,
}))

const LOCK_ATTR = "data-scroll-lock"

function isLocked() {
  return document.body.hasAttribute(LOCK_ATTR)
}

function resetBody() {
  document.body.removeAttribute(LOCK_ATTR)
  document.body.removeAttribute("style")
  document.documentElement.removeAttribute("style")
}

describe("lockScroll", () => {
  afterEach(() => {
    resetBody()
  })

  test("applies the scroll lock and clears it on cleanup", () => {
    expect(isLocked()).toBe(false)

    const release = lockScroll(document)
    expect(isLocked()).toBe(true)
    expect(document.body.style.overflow).toBe("hidden")

    release()
    expect(isLocked()).toBe(false)
    expect(document.body.style.overflow).toBe("")
  })

  test("returns a cleanup when already locked (ref-counted)", () => {
    const release1 = lockScroll(document)
    const release2 = lockScroll(document)

    expect(typeof release2).toBe("function")
    expect(isLocked()).toBe(true)

    // first release decrements but does not unlock — second caller still holds a claim
    release1()
    expect(isLocked()).toBe(true)
    expect(document.body.style.overflow).toBe("hidden")

    release2()
    expect(isLocked()).toBe(false)
    expect(document.body.style.overflow).toBe("")
  })

  test("releases are idempotent (calling twice does not double-decrement)", () => {
    const release1 = lockScroll(document)
    const release2 = lockScroll(document)

    release1()
    release1()
    release1()

    // release2 still owns the only outstanding lock — calling its release should fully unlock
    expect(isLocked()).toBe(true)

    release2()
    expect(isLocked()).toBe(false)
  })

  test("can lock again after fully releasing", () => {
    const release = lockScroll(document)
    release()
    expect(isLocked()).toBe(false)

    const release2 = lockScroll(document)
    expect(isLocked()).toBe(true)

    release2()
    expect(isLocked()).toBe(false)
  })

  test("simulates the React Strict Mode mount-cleanup-mount sequence without leaking", () => {
    // First mount registers the lock and stashes its cleanup. Strict Mode then runs the
    // setup again before the prior cleanup fires — so a second call must still produce a
    // cleanup whose effects can be unwound when the dialog ultimately closes.
    const releaseFromMount1 = lockScroll(document)
    const releaseFromMount2 = lockScroll(document)

    // dialog later closes; both cleanups run (composed via callAll in the adapter)
    releaseFromMount1()
    releaseFromMount2()

    expect(isLocked()).toBe(false)
    expect(document.body.style.overflow).toBe("")
  })

  test("nested locks across separate callers (e.g. dialog + drawer) unlock cleanly", () => {
    const releaseDialog = lockScroll(document)
    const releaseDrawer = lockScroll(document)

    // close dialog first; drawer still wants the lock
    releaseDialog()
    expect(isLocked()).toBe(true)

    releaseDrawer()
    expect(isLocked()).toBe(false)
  })

  test("does not throw when called repeatedly even with no scroll lock active", () => {
    const release = lockScroll(document)
    release()
    expect(() => release()).not.toThrow()
    expect(isLocked()).toBe(false)
  })

  test("default `document` argument falls back to global", () => {
    const release = lockScroll()
    expect(isLocked()).toBe(true)
    release()
    expect(isLocked()).toBe(false)
  })

  test("isolates locks per document", () => {
    // jsdom only gives us one Document, so emulate a second by stubbing the relevant
    // surface area. The lock map is keyed on the Document instance, so two distinct
    // instances must not collide.
    const otherDoc = document.implementation.createHTMLDocument("other")
    // jsdom synthesised documents do not have a defaultView; provide a minimal one
    Object.defineProperty(otherDoc, "defaultView", { value: window })

    const releaseMain = lockScroll(document)
    const releaseOther = lockScroll(otherDoc)

    expect(document.body.hasAttribute(LOCK_ATTR)).toBe(true)
    expect(otherDoc.body.hasAttribute(LOCK_ATTR)).toBe(true)

    releaseMain()
    expect(document.body.hasAttribute(LOCK_ATTR)).toBe(false)
    expect(otherDoc.body.hasAttribute(LOCK_ATTR)).toBe(true)

    releaseOther()
    expect(otherDoc.body.hasAttribute(LOCK_ATTR)).toBe(false)
  })

  test("warns when called from a stale state object should not regress (smoke)", () => {
    // sanity: ensure we are not leaking between tests — vitest gives each test a clean body
    expect(isLocked()).toBe(false)
    const spy = vi.spyOn(document.body, "removeAttribute")
    const release = lockScroll(document)
    release()
    expect(spy).toHaveBeenCalledWith(LOCK_ATTR)
    spy.mockRestore()
  })

  describe("viewport scroller targeting", () => {
    test("locks body by default", () => {
      const release = lockScroll(document)
      expect(document.body.style.overflow).toBe("hidden")
      expect(document.documentElement.style.overflow).not.toBe("hidden")
      release()
    })

    test("locks html instead when it establishes its own scroll container (app-shell layout)", () => {
      document.documentElement.style.overflowY = "auto"

      const release = lockScroll(document)
      expect(document.documentElement.style.overflow).toBe("hidden")
      expect(document.body.style.overflow).not.toBe("hidden")

      release()
    })
  })

  describe("scrollbar compensation", () => {
    const html = document.documentElement
    const SCROLLBAR = 15

    // jsdom has no layout: fake a classic scrollbar that vanishes once the page stops scrolling,
    // unless a stable gutter keeps its space
    function mockScrollbar(options: { gutter: boolean }) {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: 1024,
      })
      Object.defineProperty(html, "clientWidth", {
        configurable: true,
        value: 1024 - SCROLLBAR,
      })
      Object.defineProperty(html, "offsetWidth", {
        configurable: true,
        get() {
          const locked = document.body.style.overflow === "hidden"
          const kept = options.gutter && html.style.getPropertyValue("scrollbar-gutter") === "stable"
          return locked && !kept ? 1024 : 1024 - SCROLLBAR
        },
      })
      return () => {
        delete (html as any).clientWidth
        delete (html as any).offsetWidth
      }
    }

    test("reserves the gutter so nothing shifts, and reports no shift", () => {
      const restore = mockScrollbar({ gutter: true })
      const release = lockScroll(document)

      expect(html.style.getPropertyValue("scrollbar-gutter")).toBe("stable")
      expect(document.body.style.paddingRight).toBe("")
      expect(html.style.getPropertyValue("--scrollbar-width")).toBe("0px")

      release()
      expect(html.style.getPropertyValue("scrollbar-gutter")).toBe("")
      restore()
    })

    test("falls back to padding on top of the author's own when the gutter doesn't hold", () => {
      const restore = mockScrollbar({ gutter: false })
      document.body.style.paddingRight = "10px"

      const release = lockScroll(document)
      expect(html.style.getPropertyValue("scrollbar-gutter")).toBe("")
      expect(document.body.style.paddingRight).toBe(`${10 + SCROLLBAR}px`)
      expect(html.style.getPropertyValue("--scrollbar-width")).toBe(`${SCROLLBAR}px`)

      release()
      expect(document.body.style.paddingRight).toBe("10px")
      restore()
    })

    test("leaves an author's stable gutter alone", () => {
      const restore = mockScrollbar({ gutter: true })
      html.style.setProperty("scrollbar-gutter", "stable")

      const release = lockScroll(document)
      expect(document.body.style.paddingRight).toBe("")
      expect(html.style.getPropertyValue("--scrollbar-width")).toBe("0px")

      release()
      expect(html.style.getPropertyValue("scrollbar-gutter")).toBe("stable")
      restore()
    })
  })

  test("restores the author's inline overflow", () => {
    document.body.style.overflow = "auto"
    const release = lockScroll(document)
    expect(document.body.style.overflow).toBe("hidden")
    release()
    expect(document.body.style.overflow).toBe("auto")
  })

  test("waits for an existing lock to clear instead of snapshotting it", async () => {
    // another library locked the page first
    document.body.style.overflow = "hidden"

    const release = lockScroll(document)
    expect(isLocked()).toBe(true)

    // it releases while ours is still held: we take over
    document.body.style.overflow = ""
    await Promise.resolve()
    expect(document.body.style.overflow).toBe("hidden")

    // ours ends and the page is left unlocked, not locked by the stale snapshot
    release()
    expect(document.body.style.overflow).toBe("")
  })

  test("restores an inline overflow longhand", () => {
    // html scrolls here, and the page pins its scrollbar with `overflow-y: scroll`
    document.documentElement.style.overflowY = "scroll"
    const release = lockScroll(document)
    expect(document.documentElement.style.overflowY).toBe("hidden")
    release()
    expect(document.documentElement.style.overflowY).toBe("scroll")
  })

  test("puts the page back where it was on iOS if it moved while locked", () => {
    platform.ios = true
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {})
    const release = lockScroll(document)
    // the keyboard scrolled the page
    Object.defineProperty(window, "scrollY", { configurable: true, value: 240 })
    release()
    expect(scrollTo).toHaveBeenCalledWith({ left: 0, top: 0, behavior: "instant" })
    delete (window as any).scrollY
    scrollTo.mockRestore()
    platform.ios = false
  })
})
