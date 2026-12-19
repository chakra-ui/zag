// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as listbox from "../src"

const fruits = listbox.collection({
  items: [
    { label: "Apple", value: "apple" },
    { label: "Banana", value: "banana" },
    { label: "Cherry", value: "cherry" },
  ],
})

let unmount = () => {}
afterEach(() => unmount())

function setup(props: Partial<listbox.Props> = {}) {
  const mounted = mountMachine({
    machine: listbox.machine,
    connect: listbox.connect,
    props: { id: "fruits", collection: fruits, virtualFocus: false, ...props },
    render(bind) {
      const root = document.createElement("div")
      const outside = root.appendChild(document.createElement("button"))
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const list = content.appendChild(document.createElement("ul"))
      bind(list, (api) => api.getListProps())
      for (const item of (props.collection ?? fruits).items) {
        const el = list.appendChild(document.createElement("li"))
        bind(el, (api) => api.getItemProps({ item }))
      }
      return { root, outside, list }
    },
  })
  unmount = mounted.unmount
  const item = (value: string) => mounted.list.querySelector<HTMLElement>(`[data-value="${value}"]`)!
  const press = (key: string) =>
    mounted.act(() => {
      document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }))
    })
  return { ...mounted, item, press }
}

test("focusing the list hands focus to the first item", async () => {
  const { act, list, item } = setup()
  await act(() => list.focus())

  expect(document.activeElement).toBe(item("apple"))
  expect(item("apple").tabIndex).toBe(0)
  expect(list.tabIndex).toBe(-1)
  expect(list.hasAttribute("aria-activedescendant")).toBe(false)
})

test("arrow keys move focus with the highlight", async () => {
  const { act, list, item, press } = setup()
  await act(() => list.focus())

  await press("ArrowDown")
  expect(document.activeElement).toBe(item("banana"))
  expect(item("banana").tabIndex).toBe(0)
  expect(item("apple").tabIndex).toBe(-1)
})

test("the highlighted item stays the tab stop after focus leaves", async () => {
  const { act, list, item, outside, press } = setup()
  await act(() => list.focus())
  await press("ArrowDown")
  await act(() => outside.focus())

  expect(item("banana").tabIndex).toBe(0)
  expect(list.tabIndex).toBe(-1)
})

test("focusing an item from outside the machine highlights it", async () => {
  const { act, api, item } = setup()
  await act(() => item("cherry").focus())

  expect(api().highlightedValue).toBe("cherry")
})

test("clearing the highlight returns focus to the list", async () => {
  const { act, api, list } = setup()
  await act(() => list.focus())

  await act(() => api().setHighlightedValue(null))
  expect(document.activeElement).toBe(list)
  expect(list.tabIndex).toBe(0)
})

test("a highlight set while focus is elsewhere doesn't take focus", async () => {
  const { act, api, list, outside } = setup()
  await act(() => list.focus())
  await act(() => outside.focus())

  await act(() => api().setHighlightedValue("cherry"))
  expect(document.activeElement).toBe(outside)
})

test("the default mode keeps focus on the list", async () => {
  const { act, list, item, press } = setup({ virtualFocus: true })
  await act(() => list.focus())
  await press("ArrowDown")

  expect(document.activeElement).toBe(list)
  expect(list.getAttribute("aria-activedescendant")).toBe(item("banana").id)
  expect(item("banana").hasAttribute("tabindex")).toBe(false)
})

test("a focused item that leaves the collection hands focus to the list", async () => {
  const { act, list, press, setProps } = setup()
  await act(() => list.focus())
  await press("ArrowDown")

  await setProps({ collection: listbox.collection({ items: [{ label: "Apple", value: "apple" }] }) })
  await act(() => {})
  expect(document.activeElement).toBe(list)
})
