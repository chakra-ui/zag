// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as autocomplete from "../src"

async function clickOutside() {
  const harness = startMachine({
    machine: autocomplete.machine,
    connect: autocomplete.connect,
    props: { id: "fruit", open: true, collection: autocomplete.collection({ items: ["apple"] }) },
  })
  const outside = { type: "LAYER.INTERACT_OUTSIDE", src: "interact-outside", restoreFocus: false }
  await harness.act(() => harness.send(outside))
  return harness
}

test("a click outside doesn't take focus back when results arrive before the owner closes", async () => {
  const { act, service, setProps } = await clickOutside()

  await setProps({ collection: autocomplete.collection({ items: ["banana"] }) })
  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("closed.idle")
})

test("a press in the list after a refused click outside lets focus return", async () => {
  const { act, service, setProps } = await clickOutside()

  window.dispatchEvent(new Event("pointerdown"))
  await setProps({ collection: autocomplete.collection({ items: ["banana"] }) })
  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("closed.focused")
})
