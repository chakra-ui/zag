// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { installCloseWatcherFake } from "../../../utilities/dom-query/tests/dismissable/close-watcher-fake"
import * as dialog from "../src"

let browser: ReturnType<typeof installCloseWatcherFake>

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Linux; Android 14) Chrome/131")
  browser = installCloseWatcherFake(window)
})

afterEach(() => {
  browser.restore()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function setup(props: Partial<dialog.Props> = {}) {
  const onOpenChange = vi.fn()
  const mounted = mountMachine({
    machine: dialog.machine,
    connect: (service, normalize) => dialog.connect(service, normalize),
    props: { id: "settings", onOpenChange, ...props },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const positioner = root.appendChild(document.createElement("div"))
      bind(positioner, (api) => api.getPositionerProps())
      const content = positioner.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root }
    },
  })

  async function open() {
    await mounted.act(() => mounted.api().setOpen(true))
    // the layer registers once its content mounts
    vi.advanceTimersToNextFrame()
    onOpenChange.mockClear()
  }

  return { ...mounted, onOpenChange, open }
}

describe("@zag-js/dialog close watcher", () => {
  test("Android's Back closes the dialog with reason close-watcher", async () => {
    const { api, act, open, onOpenChange } = setup()
    await open()
    expect(browser.watchers()).toHaveLength(1)

    await act(() => browser.back())
    expect(api().open).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith({ open: false, reason: "close-watcher" })
  })

  test("an alert dialog closes on Back, like on Escape", async () => {
    const { api, act, open } = setup({ role: "alertdialog" })
    await open()

    await act(() => browser.back())
    expect(api().open).toBe(false)
  })

  test("a dialog that's never dismissable leaves Back to the page", async () => {
    const { api, act, open } = setup({ dismissable: false })
    await open()

    expect(await act(() => browser.back())).toBe(false)
    expect(api().open).toBe(true)
  })

  test("a refused Back keeps the dialog open after the user interacted", async () => {
    const { api, act, open } = setup({ dismissable: ({ reason }) => reason !== "close-watcher" })
    await open()
    browser.activate()

    await act(() => browser.back())
    expect(api().open).toBe(true)
    expect(browser.watchers()).toHaveLength(1)
  })

  test("a refused Back closes the dialog when the user hasn't interacted, like <dialog>", async () => {
    const { api, act, open, onOpenChange } = setup({ dismissable: ({ reason }) => reason !== "close-watcher" })
    await open()

    await act(() => browser.back())
    expect(api().open).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith({ open: false, reason: "close-watcher" })
  })
})
