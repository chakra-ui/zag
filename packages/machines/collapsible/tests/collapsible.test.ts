// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/collapsible.connect"
import { machine } from "../src/collapsible.machine"
import type { CollapsibleProps } from "../src/collapsible.types"

function render(props: Partial<CollapsibleProps> = {}) {
  return mountMachine({
    machine,
    connect,
    props: { id: "c", ...props },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      const content = root.appendChild(document.createElement("div"))
      const link = content.appendChild(document.createElement("a"))
      link.href = "#"
      // jsdom has no layout, and only a rendered link counts as tabbable
      link.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList
      bind(trigger, (api) => api.getTriggerProps())
      bind(content, (api) => api.getContentProps())
      return { root, trigger, content, link }
    },
  })
}

/** What the browser does when find-in-page matches: fires `beforematch`, then drops `hidden` */
function reveal(content: HTMLElement) {
  content.dispatchEvent(new Event("beforematch"))
  content.removeAttribute("hidden")
}

// The machine listens for matches, and hides them again, a few frames later
const frames = () => new Promise((resolve) => setTimeout(resolve, 80))

describe("collapsible / closing", () => {
  test("the trigger isn't expanded while the content animates out", async () => {
    const { act, api, trigger } = render({ defaultOpen: true })
    expect(trigger.getAttribute("aria-expanded")).toBe("true")

    await act(() => trigger.click())
    expect(api().visible).toBe(true)
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })

  test("closing again doesn't cut the animation short", async () => {
    const onExitComplete = vi.fn()
    const { act, api } = render({ defaultOpen: true, onExitComplete })

    await act(() => api().setOpen(false))
    await act(() => api().setOpen(false))
    expect(api().visible).toBe(true)

    await act(frames)
    expect(api().visible).toBe(false)
    expect(onExitComplete).toHaveBeenCalledTimes(1)
  })

  test("closing again while controlled reports the exit once", async () => {
    const onExitComplete = vi.fn()
    const { act, api, setProps } = render({ open: true, onExitComplete })

    await setProps({ open: false })
    await act(() => api().setOpen(false))

    await act(frames)
    expect(onExitComplete).toHaveBeenCalledTimes(1)
  })
})

describe("collapsible / controlled", () => {
  test("stays closed when the parent refuses to open", async () => {
    const onOpenChange = vi.fn()
    const { act, api, trigger } = render({ open: false, onOpenChange })

    await act(() => trigger.click())
    expect(onOpenChange).toHaveBeenCalledWith({ open: true, reason: "trigger-click" })
    expect(api().open).toBe(false)
  })

  test("stays open when the parent refuses to close", async () => {
    const onOpenChange = vi.fn()
    const { act, api, trigger } = render({ open: true, onOpenChange })

    await act(() => trigger.click())
    expect(onOpenChange).toHaveBeenCalledWith({ open: false, reason: "trigger-click" })
    expect(api().open).toBe(true)
  })

  test("hides a match again when the parent refuses to open", async () => {
    const onOpenChange = vi.fn()
    const { act, content } = render({ open: false, hiddenUntilFound: true, onOpenChange })
    await act(frames)

    await act(() => reveal(content))
    await act(frames)
    expect(onOpenChange).toHaveBeenCalledWith({ open: true, reason: "find-in-page" })
    expect(content.getAttribute("hidden")).toBe("until-found")
  })
})

describe("collapsible / find in page while disabled", () => {
  test("hides the match again", async () => {
    const { act, api, content } = render({ hiddenUntilFound: true, disabled: true })
    await act(frames)

    await act(() => reveal(content))
    await act(frames)
    expect(api().open).toBe(false)
    expect(content.getAttribute("hidden")).toBe("until-found")
  })

  test("stays closed when disabled after it mounts", async () => {
    const { act, api, content, setProps } = render({ hiddenUntilFound: true })
    await act(frames)

    await setProps({ disabled: true })
    await act(() => reveal(content))
    await act(frames)
    expect(api().open).toBe(false)
  })

  test("opens when enabled after it mounts", async () => {
    const { act, api, content, setProps } = render({ hiddenUntilFound: true, disabled: true })
    await act(frames)

    await setProps({ disabled: false })
    await act(() => reveal(content))
    expect(api().open).toBe(true)
  })
})

describe("collapsible / collapsed size", () => {
  test("a closed link can't be reached with a collapsed height of 0", () => {
    const { link } = render({ collapsedHeight: 0 })
    expect(link.hasAttribute("inert")).toBe(true)
  })

  test("a link can be reached once open", async () => {
    const { act, api, link } = render({ collapsedHeight: 0 })

    await act(() => api().setOpen(true))
    expect(link.hasAttribute("inert")).toBe(false)
  })
})
