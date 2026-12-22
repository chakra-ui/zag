// @vitest-environment jsdom

import { setInteractionModality } from "@zag-js/dom-query/focus-visible"
import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { beforeEach, expect, test } from "vitest"
import * as autocomplete from "../src"

// Keeps handler names as written, so tests can call them directly
const normalizeProps = createNormalizer((props) => props) as any

const pointer = { pointerType: "mouse", clientX: 0, clientY: 0 } as any

beforeEach(() => setInteractionModality("pointer"))

function setup(props: Partial<autocomplete.Props> = {}) {
  return startMachine({
    machine: autocomplete.machine,
    connect: (service) => autocomplete.connect(service, normalizeProps),
    props: { id: "ac", defaultOpen: true, collection: autocomplete.collection({ items: ["a", "b"] }), ...props },
  })
}

test("hovering an item highlights it by default", async () => {
  const { api, act } = setup()
  await act(() => api().getItemProps({ item: "b" }).onPointerMove(pointer))

  expect(api().highlightedValue).toBe("b")
})

test("hovering an item leaves the highlight alone with highlightOnHover off", async () => {
  const { api, act } = setup({ highlightOnHover: false })
  await act(() => api().setHighlightedValue("a"))
  await act(() => api().getItemProps({ item: "b" }).onPointerMove(pointer))

  expect(api().highlightedValue).toBe("a")
})

test("the pointer leaving an item keeps the keyboard highlight with highlightOnHover off", async () => {
  const { api, act } = setup({ highlightOnHover: false })
  await act(() => api().setHighlightedValue("a"))
  await act(() => api().getItemProps({ item: "a" }).onPointerLeave(pointer))

  expect(api().highlightedValue).toBe("a")
})
