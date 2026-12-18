// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { installCloseWatcherFake } from "../../../utilities/dom-query/tests/dismissable/close-watcher-fake"
import * as combobox from "../src"

let browser: ReturnType<typeof installCloseWatcherFake>

const collection = combobox.collection({ items: ["Apple", "Banana", "Cherry"] })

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

function setup(props: Partial<combobox.Props> = {}) {
  const onOpenChange = vi.fn()
  const mounted = mountMachine({
    machine: combobox.machine,
    connect: (service, normalize) => combobox.connect(service, normalize),
    props: { id: "fruit", collection, onOpenChange, ...props },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const input = root.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      const positioner = root.appendChild(document.createElement("div"))
      bind(positioner, (api) => api.getPositionerProps())
      const content = positioner.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      return { root, input }
    },
  })

  async function open() {
    mounted.input.focus()
    await mounted.act(() => mounted.api().setOpen(true))
    // the layer registers once its content mounts
    vi.advanceTimersToNextFrame()
    onOpenChange.mockClear()
  }

  return { ...mounted, onOpenChange, open }
}

describe("@zag-js/combobox close watcher", () => {
  test("Android's Back closes the list with reason close-watcher, keeping the input focused", async () => {
    const { api, act, open, input, onOpenChange } = setup()
    await open()
    expect(browser.watchers()).toHaveLength(1)

    await act(() => browser.back())
    expect(api().open).toBe(false)
    expect(onOpenChange).toHaveBeenCalledWith(expect.objectContaining({ open: false, reason: "close-watcher" }))
    expect(document.activeElement).toBe(input)
  })

  test("Back reverts unmatched text, like Escape", async () => {
    const { api, act, open } = setup({ defaultValue: ["Apple"], defaultInputValue: "Apple" })
    await open()
    await act(() => api().setInputValue("Appl"))

    await act(() => browser.back())
    expect(api().open).toBe(false)
    expect(api().inputValue).toBe("Apple")
  })

  test("a list that's never dismissable leaves Back to the page", async () => {
    const { api, act, open } = setup({ dismissable: false })
    await open()

    expect(await act(() => browser.back())).toBe(false)
    expect(api().open).toBe(true)
  })
})
