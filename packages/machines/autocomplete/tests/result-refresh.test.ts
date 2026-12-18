// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as autocomplete from "../src"

// The refresh moves apricot off the top, so keeping it can't be mistaken for highlighting the first result
const refreshed = autocomplete.collection({ items: ["avocado", "apple", "apricot"] })

// A refresh re-highlights in the next frame, so wait for it before checking
async function refresh(
  setProps: (props: { collection: typeof refreshed }) => Promise<void> | void,
  collection: typeof refreshed,
) {
  await setProps({ collection })
  await new Promise((resolve) => requestAnimationFrame(resolve))
}

async function setup() {
  const onSelect = vi.fn()
  const machine = startMachine({
    machine: autocomplete.machine,
    connect: autocomplete.connect,
    props: {
      id: "autocomplete",
      defaultOpen: true,
      autoHighlight: true,
      collection: autocomplete.collection({ items: ["apple", "apricot", "avocado"] }),
      onSelect,
    },
  })

  await machine.send({ type: "INPUT.CHANGE", value: "a" })
  await expect.poll(() => machine.api().highlightedValue).toBe("apple")

  return { ...machine, onSelect }
}

test("keeps a keyboard-highlighted suggestion when results reorder", async () => {
  const { api, send, setProps, onSelect } = await setup()
  await send({ type: "INPUT.ARROW_DOWN" })
  expect(api().highlightedValue).toBe("apricot")

  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.ENTER" })
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ itemValue: "apricot" }))
})

test("keeps a pointer-highlighted suggestion when results reorder", async () => {
  const { api, send, setProps, onSelect } = await setup()
  await send({ type: "ITEM.POINTER_MOVE", value: "apricot" })
  expect(api().highlightedValue).toBe("apricot")

  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.ENTER" })
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ itemValue: "apricot" }))
})

test("clears the highlight when the refresh drops the highlighted suggestion", async () => {
  const { api, send, setProps } = await setup()
  await send({ type: "INPUT.ARROW_DOWN" })

  await refresh(setProps, autocomplete.collection({ items: ["avocado", "apple"] }))
  expect(api().highlightedValue).toBeNull()
})

test("moves an automatic highlight to the first of the refreshed results", async () => {
  const { api, send, setProps, onSelect } = await setup()
  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("avocado")

  await send({ type: "INPUT.ENTER" })
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ itemValue: "avocado" }))
})

test("typing after arrow keys makes the highlight automatic again", async () => {
  const { api, send, setProps } = await setup()
  await send({ type: "INPUT.ARROW_DOWN" })
  expect(api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.CHANGE", value: "ap" })
  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("avocado")
})
