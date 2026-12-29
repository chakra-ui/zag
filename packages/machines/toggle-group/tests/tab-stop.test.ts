// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as toggleGroup from "../src"

let unmount = () => {}
afterEach(() => unmount())

async function setup() {
  const mounted = mountMachine({
    machine: toggleGroup.machine,
    connect: toggleGroup.connect,
    props: { id: "format" },
    render(bind) {
      const root = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      const bold = root.appendChild(document.createElement("button"))
      bind(bold, (api) => api.getItemProps({ value: "bold" }))
      const italic = root.appendChild(document.createElement("button"))
      bind(italic, (api) => api.getItemProps({ value: "italic" }))
      const underline = root.appendChild(document.createElement("button"))
      bind(underline, (api) => api.getItemProps({ value: "underline" }))
      return { root, bold, italic, underline }
    },
  })
  unmount = mounted.unmount
  await mounted.act(() => {})
  return { ...mounted, root: mounted.root as HTMLElement }
}

const tabStops = (root: HTMLElement) =>
  [root, ...root.querySelectorAll<HTMLElement>("button")].filter((el) => el.tabIndex === 0)

test("removing the focused item moves focus and the tab stop to the next one", async () => {
  const { act, bold, italic, root } = await setup()
  await act(() => bold.focus())
  await act(() => bold.remove())

  expect(document.activeElement).toBe(italic)
  expect(tabStops(root)).toEqual([italic])
})

test("removing the item with the tab stop after focus left gives the tab stop back to the root", async () => {
  const { act, bold, root } = await setup()
  await act(() => bold.focus())
  await act(() => bold.blur())
  await act(() => bold.remove())

  expect(tabStops(root)).toEqual([root])
})

test("focusing an item after the root took the tab stop back leaves one tab stop", async () => {
  const { act, bold, root, underline } = await setup()
  await act(() => bold.focus())
  await act(() => bold.blur())
  await act(() => bold.remove())
  await act(() => underline.focus())

  expect(tabStops(root)).toEqual([underline])
})

test("removing another item keeps the tab stop on the focused item", async () => {
  const { act, bold, root, underline } = await setup()
  await act(() => bold.focus())
  await act(() => underline.remove())

  expect(tabStops(root)).toEqual([bold])
})

test("disabling the item with the tab stop gives the tab stop back to the root", async () => {
  const { act, bold, root } = await setup()
  await act(() => bold.focus())
  await act(() => bold.setAttribute("data-disabled", ""))

  expect(tabStops(root)).toEqual([root])
})

test("items changing just as an item takes focus keep that item as the tab stop", async () => {
  const { act, bold, root } = await setup()
  await act(() => {
    root.append(document.createElement("span"))
    bold.focus()
  })

  expect(tabStops(root)).toEqual([bold])
})

test("renaming the item with the tab stop gives the tab stop back to the root", async () => {
  const { act, bold, root } = await setup()
  await act(() => bold.focus())
  await act(() => bold.setAttribute("data-value", "renamed"))

  expect(tabStops(root)).toEqual([root])
})
