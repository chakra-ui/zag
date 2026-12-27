// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as select from "../src"

const countries = select.collection({
  items: [
    { label: "Nigeria", value: "NG" },
    { label: "Ghana", value: "GH" },
    { label: "Kenya", value: "KE" },
  ],
})

let unmount = () => {}
afterEach(() => unmount())

function setup(props: Partial<select.Props> = {}, options: { input?: boolean } = {}) {
  const mounted = mountMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "country", collection: countries, virtualFocus: false, defaultOpen: true, ...props },
    render(bind) {
      const root = document.createElement("div")
      const outside = root.appendChild(document.createElement("button"))
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const input = options.input ? content.appendChild(document.createElement("input")) : null
      if (input) bind(input, (api) => api.getInputProps())
      const list = content.appendChild(document.createElement("ul"))
      bind(list, (api) => api.getListProps())
      for (const item of countries.items) {
        const el = list.appendChild(document.createElement("li"))
        bind(el, (api) => api.getItemProps({ item }))
      }
      return { root, outside, list, input }
    },
  })
  unmount = mounted.unmount
  const item = (value: string) => mounted.list.querySelector<HTMLElement>(`[data-value="${value}"]`)!
  return { ...mounted, item }
}

test("focusing the list hands focus to the highlighted item", async () => {
  const { act, api, list, item } = setup({ defaultHighlightedValue: "GH" })
  await act(() => list.focus())

  expect(document.activeElement).toBe(item("GH"))
  expect(api().highlightedValue).toBe("GH")
  expect(list.tabIndex).toBe(-1)
  expect(item("GH").tabIndex).toBe(-1)
  expect(list.hasAttribute("aria-activedescendant")).toBe(false)
})

test("a highlight change moves focus while the list holds it", async () => {
  const { act, api, list, item } = setup({ defaultHighlightedValue: "NG" })
  await act(() => list.focus())
  await act(() => api().setHighlightedValue("KE"))

  expect(document.activeElement).toBe(item("KE"))
})

test("clearing the highlight returns focus to the list", async () => {
  const { act, api, list } = setup({ defaultHighlightedValue: "NG" })
  await act(() => list.focus())
  await act(() => api().setHighlightedValue(null))

  expect(document.activeElement).toBe(list)
  expect(api().highlightedValue).toBe(null)
})

test("focusing an item from outside highlights it", async () => {
  const { act, api, item } = setup()
  await act(() => item("KE").focus())

  expect(api().highlightedValue).toBe("KE")
})

test("a highlight set while focus is elsewhere doesn't take focus", async () => {
  const { act, api, outside } = setup()
  await act(() => outside.focus())
  await act(() => api().setHighlightedValue("GH"))

  expect(document.activeElement).toBe(outside)
})

test("the default mode keeps focus on the list", async () => {
  const { act, api, list, item } = setup({ virtualFocus: true, defaultHighlightedValue: "NG" })
  await act(() => list.focus())
  await act(() => api().setHighlightedValue("GH"))

  expect(document.activeElement).toBe(list)
  expect(list.tabIndex).toBe(0)
  expect(list.getAttribute("aria-activedescendant")).toBe(item("GH").id)
})

test("a filter input keeps focus", async () => {
  const { act, api, input } = setup({}, { input: true })
  await act(() => input!.focus())
  await act(() => api().setHighlightedValue("GH"))

  expect(document.activeElement).toBe(input)
})

test("focus stays on the focused item when it becomes disabled, and arrows continue from it", async () => {
  const { act, list, item, setProps } = setup({ defaultHighlightedValue: "GH" })
  await act(() => list.focus())
  await setProps({
    collection: select.collection({ items: countries.items, isItemDisabled: (country) => country.value === "GH" }),
  })
  expect(document.activeElement).toBe(item("GH"))
  expect(item("GH").getAttribute("aria-disabled")).toBe("true")

  await act(() => {
    item("GH").dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }))
  })
  expect(document.activeElement).toBe(item("KE"))
})
