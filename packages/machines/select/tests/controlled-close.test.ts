// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as select from "../src"

async function clickOutside() {
  const harness = startMachine({
    machine: select.machine,
    connect: select.connect,
    props: { id: "fruit", open: true, collection: select.collection({ items: ["apple"] }) },
  })
  await harness.act(() => harness.send({ type: "CLOSE", src: "interact-outside", restoreFocus: false }))
  return harness
}

test("a click outside doesn't take focus back when the pointer leaves an item before the owner closes", async () => {
  const { act, send, service, setProps } = await clickOutside()

  await act(() => send({ type: "ITEM.POINTER_LEAVE" }))
  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("idle")
})

test("a press in the list after a refused click outside lets focus return", async () => {
  const { act, send, service, setProps } = await clickOutside()

  window.dispatchEvent(new Event("pointerdown"))
  await act(() => send({ type: "ITEM.POINTER_LEAVE" }))
  await setProps({ open: false })
  await act(() => {})
  expect(service.state.get()).toBe("focused")
})
