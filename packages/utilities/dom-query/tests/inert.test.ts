// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { inertOutside } from "../src/inert"
import { walkTreeOutside } from "../src/inert/walk-tree-outside"

const hideOthers = (
  target: Element | Element[],
  parentNode: HTMLElement | ShadowRoot = (Array.isArray(target) ? target[0] : target).ownerDocument.body,
) => walkTreeOutside(target, { parentNode, attribute: "aria-hidden" })

const inertOthers = (target: Element) =>
  walkTreeOutside(target, { parentNode: target.ownerDocument.body, attribute: "inert" })

// Each dialog sits in its own portal at the body level, mounted before any dialog opens
function setup() {
  document.body.innerHTML = `
    <main id="main"><button id="page-button"></button></main>
    <div id="portal-1"><div id="dialog-1"><button id="menu-trigger" aria-controls="menu" aria-expanded="false"></button></div></div>
    <div id="portal-2"><div id="dialog-2"></div></div>
    <div id="portal-3"><div id="dialog-3"></div></div>
    <div id="menu-portal"><div id="menu" role="menu"><div id="menu-item" role="menuitem"></div></div></div>
  `
  return (id: string) => document.getElementById(id)!
}

const isHidden = (el: Element) => el.getAttribute("aria-hidden") === "true"

const visibleIds = () =>
  ["main", "portal-1", "portal-2", "portal-3", "menu-portal"].filter((id) => !isHidden(document.getElementById(id)!))

const flush = () => new Promise((resolve) => setTimeout(resolve))

describe("hideOthers", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test("hides everything outside the target and restores it", () => {
    const get = setup()
    const undo = hideOthers(get("dialog-1"))!

    expect(visibleIds()).toEqual(["portal-1"])

    undo()

    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("keeps a nested target visible when its portal was mounted earlier", () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!

    expect(visibleIds()).toEqual(["portal-2"])

    undo2()
    expect(visibleIds()).toEqual(["portal-1"])

    undo1()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("restores the middle target when the top of three closes", () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!
    const undo3 = hideOthers(get("dialog-3"))!

    expect(visibleIds()).toEqual(["portal-3"])

    undo3()
    expect(visibleIds()).toEqual(["portal-2"])

    undo2()
    expect(visibleIds()).toEqual(["portal-1"])

    undo1()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("keeps the top target visible when an earlier lock is released first", () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!
    const undo3 = hideOthers(get("dialog-3"))!

    undo1()
    expect(visibleIds()).toEqual(["portal-3"])

    undo2()
    expect(visibleIds()).toEqual(["portal-3"])

    undo3()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("resumes the lock below when the top is released after a middle one", () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!
    const undo3 = hideOthers(get("dialog-3"))!

    undo2()
    expect(visibleIds()).toEqual(["portal-3"])

    undo3()
    expect(visibleIds()).toEqual(["portal-1"])

    undo1()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("ignores a second release of the same lock", () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!

    undo2()
    undo2()

    expect(visibleIds()).toEqual(["portal-1"])
    undo1()
  })

  test("never reveals a node that was hidden before any lock", () => {
    const get = setup()
    get("portal-2").setAttribute("aria-hidden", "true")

    const undo1 = hideOthers(get("dialog-1"))!
    const undo3 = hideOthers(get("dialog-3"))!

    expect(isHidden(get("portal-2"))).toBe(true)

    undo3()
    expect(isHidden(get("portal-2"))).toBe(true)

    undo1()
    expect(isHidden(get("portal-2"))).toBe(true)
  })

  test("reveals a popup when its controller inside the target expands", async () => {
    const get = setup()
    const undo = hideOthers(get("dialog-1"))!

    expect(isHidden(get("menu-portal"))).toBe(true)

    get("menu-trigger").setAttribute("aria-expanded", "true")
    await flush()
    expect(visibleIds()).toEqual(["portal-1", "menu-portal"])
    expect(get("menu-item").closest("[aria-hidden='true']")).toBeNull()

    get("menu-trigger").setAttribute("aria-expanded", "false")
    await flush()
    expect(visibleIds()).toEqual(["portal-1"])

    undo()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("does not touch nodes that stay hidden when re-walking", async () => {
    const get = setup()
    const undo = hideOthers(get("dialog-1"))!

    const changed: string[] = []
    const recorder = new MutationObserver((records) => {
      records.forEach((r) => changed.push((r.target as Element).id))
    })
    recorder.observe(document.body, {
      attributes: true,
      attributeFilter: ["aria-hidden"],
      subtree: true,
    })

    get("menu-trigger").setAttribute("aria-expanded", "true")
    await flush()
    get("menu-trigger").setAttribute("aria-expanded", "false")
    await flush()

    recorder.disconnect()
    expect(changed).toEqual(["menu-portal", "menu-portal"])
    undo()
  })

  test("ignores controllers inside hidden content", async () => {
    const get = setup()
    const pageButton = get("page-button")
    pageButton.setAttribute("aria-controls", "menu")
    pageButton.setAttribute("aria-expanded", "false")

    const undo = hideOthers(get("dialog-1"))!
    pageButton.setAttribute("aria-expanded", "true")
    await flush()

    expect(isHidden(get("menu-portal"))).toBe(true)
    undo()
  })

  test("only the topmost lock reacts to controllers", async () => {
    const get = setup()
    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(get("dialog-2"))!

    get("menu-trigger").setAttribute("aria-expanded", "true")
    await flush()
    expect(visibleIds()).toEqual(["portal-2"])

    undo2()
    expect(visibleIds()).toEqual(["portal-1", "menu-portal"])

    undo1()
  })

  test("does nothing when the target is no longer in the document", () => {
    const get = setup()
    const detached = get("dialog-1")
    detached.remove()

    const undo = hideOthers(detached)
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
    undo?.()
  })

  test("keeps the active lock when a detached target is pushed", () => {
    const get = setup()
    const detached = get("dialog-2")
    detached.remove()

    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(detached)!
    expect(visibleIds()).toEqual(["portal-1"])

    undo2()
    expect(visibleIds()).toEqual(["portal-1"])
    undo1()
  })

  test("keeps locks in different documents independent", () => {
    const get = setup()
    const iframe = document.createElement("iframe")
    document.body.appendChild(iframe)
    const frameDoc = iframe.contentDocument!
    frameDoc.body.innerHTML = `<main id="frame-main"></main><div id="frame-dialog"></div>`

    const undo1 = hideOthers(get("dialog-1"))!
    const undo2 = hideOthers(frameDoc.getElementById("frame-dialog")!)!

    expect(isHidden(get("main"))).toBe(true)
    expect(isHidden(frameDoc.getElementById("frame-main")!)).toBe(true)

    undo2()
    expect(isHidden(get("main"))).toBe(true)

    undo1()
    expect(isHidden(get("main"))).toBe(false)
  })
})

describe("live regions", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test("keeps a live region nested inside a wrapper visible", () => {
    document.body.innerHTML = `
      <main id="main"></main>
      <div id="wrapper"><div id="sibling"></div><div id="toasts" aria-live="polite"><div id="toast"></div></div></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = hideOthers(get("dialog"))!

    expect(isHidden(get("main"))).toBe(true)
    expect(isHidden(get("wrapper"))).toBe(false)
    expect(isHidden(get("sibling"))).toBe(true)
    expect(isHidden(get("toasts"))).toBe(false)
    expect(isHidden(get("toast"))).toBe(false)

    undo()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("keeps nested status and announcer regions visible", () => {
    document.body.innerHTML = `
      <div id="app"><div id="status" role="status"></div><div id="announcer" data-live-announcer></div><div id="content"></div></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = hideOthers(get("dialog"))!

    expect(isHidden(get("status"))).toBe(false)
    expect(isHidden(get("announcer"))).toBe(false)
    expect(isHidden(get("content"))).toBe(true)

    undo()
  })

  test("still hides around a target inside a live region", () => {
    document.body.innerHTML = `
      <div id="app" aria-live="polite"><div id="content"></div><div id="dialog"></div></div>
      <main id="main"></main>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = hideOthers(get("dialog"))!

    expect(isHidden(get("content"))).toBe(true)
    expect(isHidden(get("main"))).toBe(true)
    expect(isHidden(get("dialog"))).toBe(false)

    undo()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("inert keeps nested live regions interactive", () => {
    document.body.innerHTML = `
      <div id="wrapper"><div id="sibling"></div><div id="toasts" aria-live="polite"></div></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = inertOthers(get("dialog"))!

    expect(get("wrapper").hasAttribute("inert")).toBe(false)
    expect(get("sibling").hasAttribute("inert")).toBe(true)
    expect(get("toasts").hasAttribute("inert")).toBe(false)

    undo()
  })

  test("doesn't keep aria-live=off content, which isn't a live region", () => {
    document.body.innerHTML = `
      <div id="marquee" aria-live="off"><a id="link" href="#"></a></div>
      <div id="toasts" aria-live="polite"></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = inertOthers(get("dialog"))!

    expect(get("marquee").hasAttribute("inert")).toBe(true)
    expect(get("toasts").hasAttribute("inert")).toBe(false)

    undo()
  })
})

describe("inertOthers", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test("preserves an existing inert attribute with the value false", () => {
    const get = setup()
    const background = get("main")
    background.setAttribute("inert", "false")

    const undo = inertOthers(get("dialog-1"))!

    expect(background.getAttribute("inert")).toBe("false")

    undo()

    expect(background.getAttribute("inert")).toBe("false")
  })

  test("preserves an existing empty inert attribute through nested locks", () => {
    const get = setup()
    const background = get("main")
    background.setAttribute("inert", "")

    const undo1 = inertOthers(get("dialog-1"))!
    const undo2 = inertOthers(get("dialog-2"))!

    expect(background.getAttribute("inert")).toBe("")

    undo2()
    expect(background.getAttribute("inert")).toBe("")

    undo1()
    expect(background.getAttribute("inert")).toBe("")
  })

  test("applies only the topmost lock", () => {
    const get = setup()
    const isInert = (id: string) => get(id).hasAttribute("inert")

    const undo1 = inertOthers(get("dialog-1"))!
    const undo2 = inertOthers(get("dialog-2"))!
    const undo3 = inertOthers(get("dialog-3"))!

    expect(isInert("portal-3")).toBe(false)
    expect(isInert("portal-2")).toBe(true)

    undo3()
    expect(isInert("portal-2")).toBe(false)
    expect(isInert("portal-1")).toBe(true)

    undo2()
    undo1()
    expect(document.querySelectorAll("[inert]")).toHaveLength(0)
  })
})

describe("shadow DOM", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  test("observes a shadow root that a refresh adds", async () => {
    document.body.innerHTML = `<div id="dialog"></div><div id="host"></div>`
    const shadow = document.getElementById("host")!.attachShadow({ mode: "open" })
    shadow.innerHTML = `<div id="panel"><button id="trigger" aria-expanded="false"></button></div>`
    const targets: Element[] = [document.getElementById("dialog")!]
    const readTargets = vi.fn(() => targets)
    const walk = walkTreeOutside(readTargets, { parentNode: document.body, attribute: "aria-hidden" })

    targets.push(shadow.getElementById("panel")!)
    walk.refresh()
    readTargets.mockClear()

    shadow.getElementById("trigger")!.setAttribute("aria-expanded", "true")
    await flush()
    expect(readTargets).toHaveBeenCalled()
    walk()
  })

  test("keeps a menu controlled from inside the same shadow root", async () => {
    document.body.innerHTML = `<main id="main"></main><div id="host"></div>`
    const shadow = document.getElementById("host")!.attachShadow({ mode: "open" })
    shadow.innerHTML = `<div id="panel"><button id="trigger" aria-controls="menu" aria-expanded="false"></button></div><div id="menu" role="menu"></div><p id="sibling"></p>`
    const walk = hideOthers(shadow.getElementById("panel")!)
    expect([isHidden(shadow.getElementById("menu")!), isHidden(shadow.getElementById("sibling")!)]).toEqual([
      true,
      true,
    ])

    shadow.getElementById("trigger")!.setAttribute("aria-expanded", "true")
    await flush()
    expect([isHidden(shadow.getElementById("menu")!), isHidden(shadow.getElementById("sibling")!)]).toEqual([
      false,
      true,
    ])
    walk()
  })

  test("treats a target inside a shadow root as its host", () => {
    document.body.innerHTML = `<div id="host"></div><div id="portal"><div id="dialog-2"></div></div>`
    const host = document.getElementById("host")!
    const portal = document.getElementById("portal")!
    const shadow = host.attachShadow({ mode: "open" })
    shadow.innerHTML = `<div id="dialog-1"></div>`

    const undo1 = hideOthers(shadow.getElementById("dialog-1")!)!
    expect([isHidden(host), isHidden(portal)]).toEqual([false, true])

    const undo2 = hideOthers(document.getElementById("dialog-2")!)!
    expect([isHidden(host), isHidden(portal)]).toEqual([true, false])

    undo2()
    expect([isHidden(host), isHidden(portal)]).toEqual([false, true])

    undo1()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("keeps a shadow host visible when opened after a light DOM target", () => {
    document.body.innerHTML = `<div id="portal"><div id="dialog-1"></div></div><div id="host"></div>`
    const host = document.getElementById("host")!
    const portal = document.getElementById("portal")!
    const shadow = host.attachShadow({ mode: "open" })
    shadow.innerHTML = `<div id="dialog-2"></div>`

    const undo1 = hideOthers(document.getElementById("dialog-1")!)!
    const undo2 = hideOthers(shadow.getElementById("dialog-2")!)!
    expect([isHidden(portal), isHidden(host)]).toEqual([true, false])

    undo2()
    expect([isHidden(portal), isHidden(host)]).toEqual([false, true])

    undo1()
    expect(document.querySelectorAll("[aria-hidden]")).toHaveLength(0)
  })

  test("hides content beside the target inside nested shadow roots", () => {
    document.body.innerHTML = `<main id="main"></main><div id="outer"></div>`
    const outer = document.getElementById("outer")!.attachShadow({ mode: "open" })
    outer.innerHTML = `<p id="outer-sibling"></p><div id="inner"></div>`
    const inner = outer.getElementById("inner")!.attachShadow({ mode: "open" })
    inner.innerHTML = `<button id="inner-sibling"></button><div id="dialog"></div>`
    const hidden = () =>
      [
        document.getElementById("main")!,
        outer.getElementById("outer-sibling")!,
        inner.getElementById("inner-sibling")!,
        inner.getElementById("dialog")!,
      ].map(isHidden)

    const undo = hideOthers(inner.getElementById("dialog")!)!
    expect(hidden()).toEqual([true, true, true, false])

    undo()
    expect(hidden()).toEqual([false, false, false, false])
  })

  test("stops at a parent inside a shadow root", () => {
    document.body.innerHTML = `<div id="host"></div>`
    const shadow = document.getElementById("host")!.attachShadow({ mode: "open" })
    shadow.innerHTML = `<p id="outside"></p><div id="parent"><p id="sibling"></p><div id="dialog"></div></div>`

    const undo = hideOthers(shadow.getElementById("dialog")!, shadow.getElementById("parent")!)!
    expect([isHidden(shadow.getElementById("outside")!), isHidden(shadow.getElementById("sibling")!)]).toEqual([
      false,
      true,
    ])

    undo()
    expect(isHidden(shadow.getElementById("sibling")!)).toBe(false)
  })

  test("ignores rejected targets when walking shadow roots", () => {
    document.body.innerHTML = `<div id="parent"><p id="sibling"></p><div id="dialog"></div></div><div id="host"></div>`
    const shadow = document.getElementById("host")!.attachShadow({ mode: "open" })
    shadow.innerHTML = `<p id="shadow-sibling"></p><div id="outside-target"></div>`
    const error = vi.spyOn(console, "error").mockImplementation(() => {})

    const undo = hideOthers(
      [document.getElementById("dialog")!, shadow.getElementById("outside-target")!],
      document.getElementById("parent")!,
    )!
    expect([isHidden(document.getElementById("sibling")!), isHidden(shadow.getElementById("shadow-sibling")!)]).toEqual(
      [true, false],
    )

    undo()
    error.mockRestore()
  })

  test("leaves the shadow content of a preserved host untouched", () => {
    document.body.innerHTML = `<main id="main"></main><div id="host"></div>`
    const host = document.getElementById("host")!
    const shadow = host.attachShadow({ mode: "open" })
    shadow.innerHTML = `<p id="sibling"></p><div id="child"></div>`

    const undo = hideOthers([host, shadow.getElementById("child")!])!
    expect([isHidden(document.getElementById("main")!), isHidden(shadow.getElementById("sibling")!)]).toEqual([
      true,
      false,
    ])

    undo()
  })
})

describe("inertOutside", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  function setupPage() {
    document.body.innerHTML = `
      <main id="main"><button></button></main>
      <div id="toasts" data-inert-ignore><div id="toast"><button></button></div></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    return (id: string) => document.getElementById(id)!
  }

  test("makes everything outside the targets inert", () => {
    const supported = "inert" in HTMLElement.prototype
    if (!supported) Object.defineProperty(HTMLElement.prototype, "inert", { configurable: true, value: false })
    const get = setupPage()

    const undo = inertOutside([get("dialog")], { defer: false })
    expect(get("main").hasAttribute("inert")).toBe(true)
    expect(get("main").hasAttribute("aria-hidden")).toBe(false)
    expect(get("portal").hasAttribute("inert")).toBe(false)

    undo()
    expect(get("main").hasAttribute("inert")).toBe(false)
    if (!supported) delete (HTMLElement.prototype as any).inert
  })

  test("falls back to aria-hidden without inert support", () => {
    const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "inert")
    if (descriptor) delete (HTMLElement.prototype as any).inert
    const get = setupPage()

    const undo = inertOutside([get("dialog")], { defer: false })
    expect(get("main").getAttribute("aria-hidden")).toBe("true")
    expect(get("main").hasAttribute("inert")).toBe(false)

    undo()
    expect(get("main").hasAttribute("aria-hidden")).toBe(false)
    if (descriptor) Object.defineProperty(HTMLElement.prototype, "inert", descriptor)
  })

  test("keeps alert, log and status roles reachable without aria-live", () => {
    document.body.innerHTML = `
      <main id="main"></main>
      <div id="alert" role="alert"></div>
      <div id="log" role="log"></div>
      <div id="status" role="status"></div>
      <div id="portal"><div id="dialog"></div></div>
    `
    const get = (id: string) => document.getElementById(id)!
    const undo = inertOutside([get("dialog")], { defer: false })

    expect(isHidden(get("main"))).toBe(true)
    expect(isHidden(get("alert"))).toBe(false)
    expect(isHidden(get("log"))).toBe(false)
    expect(isHidden(get("status"))).toBe(false)

    undo()
  })

  test("leaves data-inert-ignore elements usable", () => {
    const get = setupPage()
    const undo = inertOutside([get("dialog")], { defer: false })
    expect(isHidden(get("toasts"))).toBe(false)
    expect(isHidden(get("main"))).toBe(true)
    undo()
  })
})
