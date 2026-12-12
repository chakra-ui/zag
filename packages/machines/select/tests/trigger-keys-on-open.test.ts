// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { collection, connect, machine } from "../src"

const fruits = collection({
  items: ["apple", "banana", "cherry", "grape", "lemon"],
})

beforeEach(() => {
  // Frames only run when advanced, so the content hasn't taken focus and keys reach the trigger
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function setup(props: { defaultOpen?: boolean } = {}) {
  const onValueChange = vi.fn()
  const onOpenChange = vi.fn()
  const select = mountMachine({
    machine,
    connect,
    props: {
      id: "fruit",
      collection: fruits,
      onValueChange,
      onOpenChange,
      // jsdom has no layout, so nothing reads as tabbable: name the element the frame focuses
      initialFocusEl: () => document.querySelector<HTMLElement>("[data-select-list]"),
      ...props,
    },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const positioner = root.appendChild(document.createElement("div"))
      bind(positioner, (api) => api.getPositionerProps())
      const content = positioner.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      // jsdom has no element scrolling
      content.scrollTo = () => {}
      const list = content.appendChild(document.createElement("div"))
      bind(list, (api) => api.getListProps())
      return { root, trigger, list }
    },
  })

  const press = (key: string) =>
    select.act(() =>
      select.trigger.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })),
    )

  const focusTrigger = () => select.act(() => select.trigger.focus())

  return { ...select, press, focusTrigger, onValueChange, onOpenChange }
}

describe("select / trigger keys while open", () => {
  test("Enter, ArrowDown, Enter selects the second item", async () => {
    const { focusTrigger, api, press, onValueChange, onOpenChange } = setup()
    await focusTrigger()
    await press("Enter")
    expect(api().open).toBe(true)
    expect(api().highlightedValue).toBe("apple")

    await press("ArrowDown")
    expect(api().highlightedValue).toBe("banana")

    await press("Enter")
    expect(api().value).toEqual(["banana"])
    expect(api().open).toBe(false)
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ value: ["banana"], reason: "item-select" }),
    )
    expect(onOpenChange).toHaveBeenLastCalledWith(expect.objectContaining({ open: false, reason: "item-select" }))
  })

  test("ArrowUp moves the highlight back", async () => {
    const { focusTrigger, api, press } = setup()
    await focusTrigger()
    await press("ArrowDown")
    await press("ArrowDown")
    await press("ArrowDown")
    expect(api().highlightedValue).toBe("cherry")

    await press("ArrowUp")
    expect(api().highlightedValue).toBe("banana")
  })

  test("Home and End highlight the first and last items", async () => {
    const { focusTrigger, api, press } = setup()
    await focusTrigger()
    await press("Enter")

    await press("End")
    expect(api().highlightedValue).toBe("lemon")

    await press("Home")
    expect(api().highlightedValue).toBe("apple")
  })

  test("typeahead highlights the matching item without selecting it", async () => {
    const { focusTrigger, api, press } = setup()
    await focusTrigger()
    await press("Enter")

    await press("g")
    expect(api().highlightedValue).toBe("grape")
    expect(api().value).toEqual([])
    expect(api().open).toBe(true)
  })

  test("keys act on the list when open by default and the trigger has focus", async () => {
    const { focusTrigger, api, press } = setup({ defaultOpen: true })
    await focusTrigger()
    await press("ArrowDown")
    expect(api().highlightedValue).toBe("apple")

    await press("Enter")
    expect(api().value).toEqual(["apple"])
  })
})

describe("select / initial focus frame", () => {
  test("focuses the list on the next frame", async () => {
    const { focusTrigger, list, press } = setup()
    await focusTrigger()
    await press("Enter")

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(list)
  })

  test("selecting from the trigger before the frame leaves focus on the trigger", async () => {
    const { focusTrigger, trigger, press } = setup()
    await focusTrigger()
    await press("Enter")
    await press("Enter")

    vi.advanceTimersToNextFrame()
    expect(document.activeElement).toBe(trigger)
  })
})
