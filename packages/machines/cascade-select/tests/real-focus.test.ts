// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as cascadeSelect from "../src"

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [
      { value: "africa", label: "Africa", children: [{ value: "kenya", label: "Kenya" }] },
      { value: "asia", label: "Asia", children: [{ value: "japan", label: "Japan" }] },
    ],
  },
})

let unmount = () => {}
afterEach(() => unmount())

function setup(props: Partial<cascadeSelect.Props> = {}) {
  const mounted = mountMachine({
    machine: cascadeSelect.machine,
    connect: cascadeSelect.connect,
    props: { id: "location", collection, virtualFocus: false, defaultOpen: true, ...props },
    render(bind) {
      const root = document.createElement("div")
      const outside = root.appendChild(document.createElement("button"))
      const content = root.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      const paths = [[0], [0, 0], [1], [1, 0]]
      for (const indexPath of paths) {
        const item = collection.at(indexPath)!
        const value = collection.getValuePath(indexPath)
        const el = content.appendChild(document.createElement("div"))
        bind(el, (api) => api.getItemProps({ item, indexPath, value }))
      }
      return { root, outside, content }
    },
  })
  unmount = mounted.unmount
  const item = (value: string) => mounted.content.querySelector<HTMLElement>(`[data-value="${value}"]`)!
  return { ...mounted, item }
}

test("focusing the content hands focus to the highlighted item", async () => {
  const { act, content, item } = setup({ defaultHighlightedValue: ["asia"] })
  await act(() => content.focus())

  expect(document.activeElement).toBe(item("asia"))
  expect(item("asia").tabIndex).toBe(-1)
  expect(content.hasAttribute("aria-activedescendant")).toBe(false)
})

test("a highlight change moves focus to the deepest highlighted item", async () => {
  const { act, api, content, item } = setup({ defaultHighlightedValue: ["africa"] })
  await act(() => content.focus())
  await act(() => api().setHighlightedValue(["africa", "kenya"]))

  expect(document.activeElement).toBe(item("africa,kenya"))
})

test("clearing the highlight returns focus to the content", async () => {
  const { act, api, content } = setup({ defaultHighlightedValue: ["africa"] })
  await act(() => content.focus())
  await act(() => api().setHighlightedValue(null))

  expect(document.activeElement).toBe(content)
})

test("focusing an item from outside highlights its path", async () => {
  const { act, api, item } = setup()
  await act(() => item("asia,japan").focus())

  expect(api().highlightedValue).toEqual(["asia", "japan"])
})

test("a highlight set while focus is elsewhere doesn't take focus", async () => {
  const { act, api, outside } = setup()
  await act(() => outside.focus())
  await act(() => api().setHighlightedValue(["asia"]))

  expect(document.activeElement).toBe(outside)
})

test("the default mode keeps focus on the content", async () => {
  const { act, api, content, item } = setup({ virtualFocus: true, defaultHighlightedValue: ["africa"] })
  await act(() => content.focus())
  await act(() => api().setHighlightedValue(["asia"]))

  expect(document.activeElement).toBe(content)
  expect(content.getAttribute("aria-activedescendant")).toBe(item("asia").id)
})
