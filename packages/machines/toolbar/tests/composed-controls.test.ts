// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import * as segmentedControl from "@zag-js/segmented-control"
import * as toggleGroup from "@zag-js/toggle-group"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import * as toolbar from "../src"

let cleanups: Array<() => void> = []

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
})

afterEach(() => {
  for (const cleanup of cleanups.reverse()) cleanup()
  cleanups = []
  vi.useRealTimers()
})

interface SetupOptions {
  /** Disables the whole toolbar */
  disabled?: boolean
  /** Disables the Align right toggle */
  rightDisabled?: boolean
}

async function setup(options: SetupOptions = {}) {
  const { disabled = false, rightDisabled = false } = options
  const bar = mountMachine({
    machine: toolbar.machine,
    connect: toolbar.connect,
    props: { id: "editor", disabled },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const cut = root.appendChild(document.createElement("button"))
      bind(cut, (api) => api.getItemProps({ value: "cut" }))

      const align = root.appendChild(document.createElement("div"))
      const left = align.appendChild(document.createElement("button"))
      bind(left, (api) => api.getItemProps({ value: "align-left" }))
      const right = align.appendChild(document.createElement("button"))
      bind(right, (api) => api.getItemProps({ value: "align-right", disabled: rightDisabled }))

      const view = root.appendChild(document.createElement("div"))
      const list = view.appendChild(document.createElement("button"))
      bind(list, (api) => api.getItemProps({ value: "view-list" }))
      const board = view.appendChild(document.createElement("button"))
      bind(board, (api) => api.getItemProps({ value: "view-board" }))

      const paste = root.appendChild(document.createElement("button"))
      bind(paste, (api) => api.getItemProps({ value: "paste" }))

      const outside = document.createElement("button")
      document.body.append(outside)
      cleanups.push(() => outside.remove())
      return { root, cut, align, left, right, view, list, board, paste, outside }
    },
  })
  cleanups.push(bar.unmount)

  const toolbarContext = { disabled, orientation: "horizontal" as const }

  const alignment = mountMachine({
    machine: toggleGroup.machine,
    connect: toggleGroup.connect,
    props: { id: "align", toolbar: toolbarContext },
    render(bind) {
      bind(bar.align, (api) => api.getRootProps())
      bind(bar.left, (api) => api.getItemProps({ value: "left" }))
      bind(bar.right, (api) => api.getItemProps({ value: "right", disabled: rightDisabled }))
      return {}
    },
  })
  cleanups.push(alignment.unmount)

  const views = mountMachine({
    machine: segmentedControl.machine,
    connect: segmentedControl.connect,
    props: { id: "view", defaultValue: "list", toolbar: toolbarContext },
    render(bind) {
      bind(bar.view, (api) => api.getRootProps())
      bind(bar.list, (api) => api.getItemProps({ value: "list" }))
      bind(bar.board, (api) => api.getItemProps({ value: "board" }))
      return {}
    },
  })
  cleanups.push(views.unmount)

  await bar.act(() => {})

  const pressKey = async (key: string) => {
    const target = document.activeElement!
    await bar.act(() => target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })))
    vi.advanceTimersToNextFrame()
  }

  const tabStops = () =>
    [bar.root as HTMLElement, ...bar.root!.querySelectorAll<HTMLElement>("button")].filter((el) => el.tabIndex === 0)

  return { ...bar, alignment, views, pressKey, tabStops }
}

test("a focused toggle is the toolbar's only tab stop", async () => {
  const { act, api, right, tabStops } = await setup()
  await act(() => right.focus())

  expect(api().focusedValue).toBe("align-right")
  expect(tabStops()).toEqual([right])
})

test("a focused segment is the toolbar's only tab stop", async () => {
  const { act, board, tabStops } = await setup()
  await act(() => board.focus())

  expect(tabStops()).toEqual([board])
})

test("arrow keys move across toolbar items, toggles and segments", async () => {
  const { act, board, cut, left, list, paste, pressKey, right } = await setup()
  await act(() => cut.focus())

  await pressKey("ArrowRight")
  expect(document.activeElement).toBe(left)
  await pressKey("ArrowRight")
  expect(document.activeElement).toBe(right)
  await pressKey("ArrowRight")
  expect(document.activeElement).toBe(list)
  await pressKey("ArrowRight")
  expect(document.activeElement).toBe(board)
  await pressKey("ArrowRight")
  expect(document.activeElement).toBe(paste)
})

test("the toolbar's arrow keys move across segments without selecting them", async () => {
  const { act, board, list, pressKey, views } = await setup()
  await act(() => list.focus())
  await pressKey("ArrowRight")

  expect(document.activeElement).toBe(board)
  expect(views.api().value).toBe("list")
})

test("arrow keys across the toolbar move and select within a segmented control", async () => {
  const { act, board, list, pressKey, views } = await setup()
  await act(() => list.focus())
  await pressKey("ArrowDown")

  expect(document.activeElement).toBe(board)
  expect(views.api().value).toBe("board")
})

test("clicking a toggle presses it", async () => {
  const { act, alignment, right } = await setup()
  await act(() => right.click())

  expect(alignment.api().value).toEqual(["right"])
})

test("a disabled toolbar keeps its toggles and segments focusable", async () => {
  const { act, board, right, tabStops } = await setup({ disabled: true })

  expect(right.disabled).toBe(false)
  expect(board.disabled).toBe(false)

  await act(() => right.focus())
  expect(document.activeElement).toBe(right)
  expect(tabStops()).toEqual([right])
})

test("a disabled toggle stays reachable with the arrow keys and can't be pressed", async () => {
  const { act, alignment, left, pressKey, right } = await setup({ rightDisabled: true })
  await act(() => left.focus())
  await pressKey("ArrowRight")

  expect(document.activeElement).toBe(right)
  await act(() => right.click())
  expect(alignment.api().value).toEqual([])
})

test("removing the focused toggle gives the tab stop back to the root", async () => {
  const { act, api, outside, right, root, tabStops } = await setup()
  await act(() => right.focus())
  await act(() => outside.focus())
  await act(() => right.remove())

  expect(api().focusedValue).toBe(null)
  expect(tabStops()).toEqual([root])
})

test("api.focus focuses a toggle by its toolbar value", async () => {
  const { act, api, right } = await setup()
  await act(() => api().focus("align-right"))

  expect(document.activeElement).toBe(right)
})

test("api.focus with the focused value returns to the toggle after focus leaves", async () => {
  const { act, api, outside, right } = await setup()
  await act(() => right.focus())
  await act(() => outside.focus())
  await act(() => api().focus(api().focusedValue!))

  expect(document.activeElement).toBe(right)
})
