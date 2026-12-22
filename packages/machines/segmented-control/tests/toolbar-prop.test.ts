// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import type { ToolbarContext } from "@zag-js/types"
import { afterEach, expect, test } from "vitest"
import * as segmentedControl from "../src"

let unmount = () => {}
afterEach(() => unmount())

function setup(toolbar: ToolbarContext, props: Partial<segmentedControl.Props> = {}, boardDisabled = false) {
  const mounted = mountMachine({
    machine: segmentedControl.machine,
    connect: segmentedControl.connect,
    props: { id: "view", defaultValue: "list", toolbar, ...props },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const list = root.appendChild(document.createElement("button"))
      bind(list, (api) => api.getItemProps({ value: "list" }))
      const board = root.appendChild(document.createElement("button"))
      bind(board, (api) => api.getItemProps({ value: "board", disabled: boardDisabled }))
      return { root, list, board }
    },
  })
  unmount = mounted.unmount
  return { ...mounted, root: mounted.root as HTMLElement }
}

const keydown = (el: HTMLElement, key: string) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true })
  el.dispatchEvent(event)
  return event
}

test("leaves the tab stop to the toolbar", () => {
  const { board, list } = setup({ disabled: false, orientation: "horizontal" })

  expect(list.hasAttribute("tabindex")).toBe(false)
  expect(board.hasAttribute("tabindex")).toBe(false)
})

test("leaves the toolbar's arrow keys, Home and End to the toolbar", () => {
  const { list } = setup({ disabled: false, orientation: "horizontal" })

  expect(keydown(list, "ArrowRight").defaultPrevented).toBe(false)
  expect(keydown(list, "ArrowLeft").defaultPrevented).toBe(false)
  expect(keydown(list, "Home").defaultPrevented).toBe(false)
  expect(keydown(list, "End").defaultPrevented).toBe(false)
})

test("keeps the arrow keys across the toolbar", async () => {
  const { act, api, board, list } = setup({ disabled: false, orientation: "horizontal" })
  await act(() => list.focus())
  await act(() => keydown(list, "ArrowDown"))

  expect(document.activeElement).toBe(board)
  expect(api().value).toBe("board")
})

test("takes the toolbar's disabled state, without disabling its items natively", () => {
  const { api, list } = setup({ disabled: true, orientation: "horizontal" })

  expect(api().getItemState({ value: "list" }).disabled).toBe(true)
  expect(list.disabled).toBe(false)
})

test("takes the toolbar's orientation unless it has its own", () => {
  const fromToolbar = setup({ disabled: false, orientation: "vertical" })
  expect(fromToolbar.root.getAttribute("data-orientation")).toBe("vertical")
  fromToolbar.unmount()

  const own = setup({ disabled: false, orientation: "vertical" }, { orientation: "horizontal" })
  expect(own.root.getAttribute("data-orientation")).toBe("horizontal")
})

test("marks its disabled items aria-disabled, since they aren't natively disabled", () => {
  const { list } = setup({ disabled: true, orientation: "horizontal" })

  expect(list.getAttribute("aria-disabled")).toBe("true")
})

test("doesn't select with the arrow keys when the toolbar is disabled", async () => {
  const { act, api, list } = setup({ disabled: true, orientation: "horizontal" })
  await act(() => list.focus())
  await act(() => keydown(list, "ArrowDown"))

  expect(api().value).toBe("list")
})

test("skips a disabled segment with the arrow keys", async () => {
  const { act, api, list } = setup({ disabled: false, orientation: "horizontal" }, {}, true)
  await act(() => list.focus())
  await act(() => keydown(list, "ArrowDown"))

  expect(api().value).toBe("list")
})
