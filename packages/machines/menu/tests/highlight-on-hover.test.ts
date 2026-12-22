// @vitest-environment jsdom

import { setInteractionModality } from "@zag-js/dom-query/focus-visible"
import { installDomShims } from "@zag-js/testing/dom"
import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as menu from "../src"

// positioning needs ResizeObserver
installDomShims()

let unmount = () => {}
afterEach(() => unmount())

function setup(props: Partial<menu.Props> = {}) {
  const mounted = mountMachine({
    machine: menu.machine,
    connect: menu.connect,
    props: { id: "m", defaultOpen: true, ...props },
    render(bind) {
      const content = document.createElement("div")
      bind(content, (api) => api.getContentProps())
      const list = content.appendChild(document.createElement("div"))
      bind(list, (api) => api.getListProps())
      const a = list.appendChild(document.createElement("div"))
      bind(a, (api) => api.getItemProps({ value: "a" }))
      const b = list.appendChild(document.createElement("div"))
      bind(b, (api) => api.getItemProps({ value: "b" }))
      return { root: content, a, b }
    },
  })
  unmount = mounted.unmount
  return mounted
}

// jsdom events read as virtual input, so each one says it came from the pointer
function hover(el: HTMLElement, type: "pointermove" | "pointerleave") {
  setInteractionModality("pointer")
  el.dispatchEvent(new PointerEvent(type, { pointerType: "mouse", bubbles: type === "pointermove" }))
}

test("hovering an item highlights it by default", async () => {
  const { act, api, b } = setup()
  await act(() => hover(b, "pointermove"))

  expect(api().highlightedValue).toBe("b")
})

test("hovering an item leaves the highlight alone with highlightOnHover off", async () => {
  const { act, api, b } = setup({ highlightOnHover: false })
  await act(() => api().setHighlightedValue("a"))
  await act(() => hover(b, "pointermove"))

  expect(api().highlightedValue).toBe("a")
})

test("the pointer leaving an item keeps the keyboard highlight with highlightOnHover off", async () => {
  const { act, api, a } = setup({ highlightOnHover: false })
  await act(() => api().setHighlightedValue("a"))
  await act(() => hover(a, "pointerleave"))

  expect(api().highlightedValue).toBe("a")
})

test("the pointer leaving an item clears its highlight by default", async () => {
  const { act, api, a } = setup()
  await act(() => hover(a, "pointermove"))
  await act(() => hover(a, "pointerleave"))

  expect(api().highlightedValue).toBe(null)
})
