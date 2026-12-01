// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest"
import { trackPopupTabOrder } from "../src/popup"

function markVisible<T extends HTMLElement>(element: T): T {
  Object.defineProperty(element, "offsetWidth", { configurable: true, get: () => 1 })
  Object.defineProperty(element, "offsetHeight", { configurable: true, get: () => 1 })
  Object.defineProperty(element, "getClientRects", {
    configurable: true,
    value: () => [{ width: 1, height: 1 }],
  })
  return element
}

function createButton(text: string) {
  const button = markVisible(document.createElement("button"))
  button.type = "button"
  button.textContent = text
  return button
}

function pressTab(shiftKey = false) {
  const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true, composed: true, shiftKey })
  document.activeElement?.dispatchEvent(event)
  return event.defaultPrevented
}

describe("trackPopupTabOrder", () => {
  afterEach(() => {
    document.body.innerHTML = ""
  })

  it("does not loop into portalled content when the trigger is the last page tabbable", () => {
    const trigger = createButton("Trigger")
    const content = markVisible(document.createElement("div"))
    const first = createButton("First")
    const last = createButton("Last")
    content.append(first, last)
    // Portalled: content is after the trigger at the end of the body
    document.body.append(trigger, content)

    const cleanup = trackPopupTabOrder(content, trigger)

    last.focus()
    expect(pressTab()).toBe(false)
    expect(document.activeElement).toBe(last)

    cleanup()
  })

  it("tabs from the last content item to the next tabbable after the trigger", () => {
    const trigger = createButton("Trigger")
    const after = createButton("After")
    const content = markVisible(document.createElement("div"))
    const first = createButton("First")
    const last = createButton("Last")
    content.append(first, last)
    document.body.append(trigger, after, content)

    const cleanup = trackPopupTabOrder(content, trigger)

    last.focus()
    pressTab()

    expect(document.activeElement).toBe(after)

    cleanup()
  })

  it("shift+tabs from the next after trigger into the last content item", () => {
    const trigger = createButton("Trigger")
    const after = createButton("After")
    const content = markVisible(document.createElement("div"))
    const first = createButton("First")
    const last = createButton("Last")
    content.append(first, last)
    document.body.append(trigger, after, content)

    const cleanup = trackPopupTabOrder(content, trigger)

    after.focus()
    pressTab(true)

    expect(document.activeElement).toBe(last)

    cleanup()
  })

  it("tabs from the trigger into the first content item", () => {
    const trigger = createButton("Trigger")
    const content = markVisible(document.createElement("div"))
    const first = createButton("First")
    const last = createButton("Last")
    content.append(first, last)
    document.body.append(trigger, content)

    const cleanup = trackPopupTabOrder(content, trigger)

    trigger.focus()
    pressTab()

    expect(document.activeElement).toBe(first)

    cleanup()
  })

  it("resolves container and trigger getters on keydown", () => {
    const trigger = createButton("Trigger")
    const after = createButton("After")
    document.body.append(trigger, after)

    let content: HTMLElement | null = null
    const cleanup = trackPopupTabOrder(
      () => content,
      () => trigger,
    )

    content = markVisible(document.createElement("div"))
    const first = createButton("First")
    const last = createButton("Last")
    content.append(first, last)
    document.body.append(content)

    last.focus()
    pressTab()

    expect(document.activeElement).toBe(after)

    cleanup()
  })

  it("uses the panel itself as the entry point when it has no tab stops", () => {
    const trigger = createButton("Trigger")
    const panel = markVisible(document.createElement("div"))
    panel.tabIndex = -1
    document.body.append(trigger, panel)
    const cleanup = trackPopupTabOrder(panel, trigger)

    trigger.focus()
    expect(pressTab()).toBe(true)
    expect(document.activeElement).toBe(panel)
    expect(pressTab(true)).toBe(true)
    expect(document.activeElement).toBe(trigger)
    cleanup()
  })

  it("returns from the focused panel and honors a child that cancels Tab", () => {
    const trigger = createButton("Trigger")
    const panel = markVisible(document.createElement("div"))
    const first = createButton("First")
    panel.tabIndex = -1
    panel.append(first)
    document.body.append(trigger, panel)
    const cleanup = trackPopupTabOrder(panel, trigger)

    panel.focus()
    pressTab(true)
    expect(document.activeElement).toBe(trigger)

    first.focus()
    first.addEventListener("keydown", (event) => event.preventDefault(), { once: true })
    pressTab(true)
    expect(document.activeElement).toBe(first)
    cleanup()
  })

  it("orders positive tab indices and uses a programmatically focused trigger as a page anchor", () => {
    const trigger = createButton("Trigger")
    trigger.tabIndex = -1
    const after = createButton("After")
    const first = createButton("First in DOM")
    const positive = createButton("First in Tab order")
    positive.tabIndex = 2
    const disabled = createButton("Disabled")
    disabled.tabIndex = 1
    disabled.disabled = true
    const panel = markVisible(document.createElement("div"))
    panel.append(first, positive, disabled)
    document.body.append(trigger, after, panel)
    const cleanup = trackPopupTabOrder(panel, trigger)

    trigger.focus()
    pressTab()
    expect(document.activeElement).toBe(positive)
    pressTab()
    expect(document.activeElement).toBe(first)
    pressTab()
    expect(document.activeElement).toBe(after)
    cleanup()
  })

  it("finds a slot inside a shadow host without a tab stop of its own", () => {
    const trigger = createButton("Trigger")
    const panel = markVisible(document.createElement("div"))
    const host = document.createElement("div")
    const shadow = host.attachShadow({ mode: "open" })
    const slot = document.createElement("slot")
    shadow.append(slot)
    const slotted = createButton("Slotted")
    host.append(slotted)
    panel.append(host, createButton("After host"))
    document.body.append(trigger, panel)
    const cleanup = trackPopupTabOrder(panel, trigger)

    trigger.focus()
    pressTab()
    expect(document.activeElement).toBe(slotted)
    cleanup()
  })
})
