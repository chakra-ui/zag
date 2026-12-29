// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test, vi } from "vitest"
import * as toolbar from "../src"

let unmount = () => {}
afterEach(() => unmount())

async function setup() {
  const mounted = mountMachine({
    machine: toolbar.machine,
    connect: toolbar.connect,
    props: { id: "editor" },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const cut = root.appendChild(document.createElement("button"))
      bind(cut, (api) => api.getItemProps({ value: "cut" }))
      const copy = root.appendChild(document.createElement("button"))
      bind(copy, (api) => api.getItemProps({ value: "copy" }))
      const nonItem = root.appendChild(document.createElement("button"))
      const paste = root.appendChild(document.createElement("button"))
      bind(paste, (api) => api.getItemProps({ value: "paste" }))
      return { root, cut, copy, nonItem, paste }
    },
  })
  unmount = mounted.unmount
  await mounted.act(() => {})
  return { ...mounted, root: mounted.root as HTMLElement }
}

const tabStops = (root: HTMLElement) =>
  [root, ...root.querySelectorAll<HTMLElement>("[data-toolbar-item]")].filter((el) => el.tabIndex === 0)

test("removing the focused item moves focus and the tab stop to the next one", async () => {
  const { act, api, copy, cut, root } = await setup()
  await act(() => cut.focus())
  await act(() => cut.remove())

  expect(document.activeElement).toBe(copy)
  expect(api().focusedValue).toBe("copy")
  expect(tabStops(root)).toEqual([copy])
})

test("removing the item with the tab stop after focus left gives the tab stop back to the root", async () => {
  const { act, api, cut, root } = await setup()
  await act(() => cut.focus())
  await act(() => cut.blur())
  await act(() => cut.remove())

  expect(api().focusedValue).toBe(null)
  expect(tabStops(root)).toEqual([root])
})

test("focusing an item after the root took the tab stop back leaves one tab stop", async () => {
  const { act, cut, paste, root } = await setup()
  await act(() => cut.focus())
  await act(() => cut.blur())
  await act(() => cut.remove())
  await act(() => paste.focus())

  expect(tabStops(root)).toEqual([paste])
})

test("removing another item keeps the tab stop on the focused item", async () => {
  const { act, api, cut, paste, root } = await setup()
  await act(() => cut.focus())
  await act(() => paste.remove())

  expect(api().focusedValue).toBe("cut")
  expect(tabStops(root)).toEqual([cut])
})

test("disabling the item with the tab stop gives the tab stop back to the root", async () => {
  const { act, api, cut, root } = await setup()
  await act(() => cut.focus())
  await act(() => cut.setAttribute("data-disabled", ""))

  expect(api().focusedValue).toBe(null)
  expect(tabStops(root)).toEqual([root])
})

test("items changing just as an item takes focus keep that item as the tab stop", async () => {
  const { act, api, cut, root } = await setup()
  await act(() => {
    root.append(document.createElement("span"))
    cut.focus()
  })

  expect(api().focusedValue).toBe("cut")
  expect(tabStops(root)).toEqual([cut])
})

test("arrow keys still move from a non-item element after items change", async () => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  const { act, cut, nonItem, root } = await setup()
  await act(() => nonItem.focus())
  await act(() => root.append(document.createElement("span")))
  await act(() => nonItem.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })))
  vi.advanceTimersToNextFrame()
  vi.useRealTimers()

  expect(document.activeElement).toBe(cut)
})

test("renaming the item with the tab stop gives the tab stop back to the root", async () => {
  const { act, api, cut, root } = await setup()
  await act(() => cut.focus())
  await act(() => cut.setAttribute("data-toolbar-value", "renamed"))

  expect(api().focusedValue).toBe(null)
  expect(tabStops(root)).toEqual([root])
})

test("arrow keys skip an item that a composed component disabled natively", async () => {
  const { act, copy, cut, paste } = await setup()
  await act(() => copy.setAttribute("disabled", ""))
  await act(() => cut.focus())
  await act(() => cut.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })))
  await new Promise((resolve) => requestAnimationFrame(resolve))

  expect(document.activeElement).toBe(paste)
})
