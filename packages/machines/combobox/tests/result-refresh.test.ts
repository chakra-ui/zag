// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test, vi } from "vitest"
import * as combobox from "../src"

// The refresh moves apricot off the top, so keeping it can't be mistaken for highlighting the first result
const refreshed = combobox.collection({ items: ["avocado", "apple", "apricot"] })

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
    machine: combobox.machine,
    connect: combobox.connect,
    props: {
      id: "combobox",
      autoHighlight: true,
      collection: combobox.collection({ items: ["apple", "apricot", "avocado"] }),
      onSelect,
    },
  })

  await machine.send({ type: "INPUT.FOCUS" })
  await machine.send({ type: "INPUT.CHANGE", value: "a" })
  await expect.poll(() => machine.api().highlightedValue).toBe("apple")

  return { ...machine, onSelect }
}

test("keeps a keyboard-highlighted option when results reorder", async () => {
  const { api, send, setProps, onSelect } = await setup()
  await send({ type: "INPUT.ARROW_DOWN" })
  expect(api().highlightedValue).toBe("apricot")

  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.ENTER" })
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ itemValue: "apricot" }))
})

test("keeps a pointer-highlighted option when results reorder", async () => {
  const { api, send, setProps, onSelect } = await setup()
  await send({ type: "ITEM.POINTER_MOVE", value: "apricot" })
  expect(api().highlightedValue).toBe("apricot")

  await refresh(setProps, refreshed)
  expect(api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.ENTER" })
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ itemValue: "apricot" }))
})

test("highlights the first result when the refresh drops the highlighted option", async () => {
  const { api, send, setProps } = await setup()
  await send({ type: "INPUT.ARROW_DOWN" })

  await refresh(setProps, combobox.collection({ items: ["avocado", "apple"] }))
  expect(api().highlightedValue).toBe("avocado")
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

test("the chosen label survives results that don't include it", async () => {
  const { api, act, send, setProps } = await setup()
  await act(() => api().setValue(["apple"]))
  expect(api().valueAsString).toBe("apple")

  await send({ type: "INPUT.CHANGE", value: "av" })
  await setProps({ collection: combobox.collection({ items: ["avocado"] }) })
  expect(api().value).toEqual(["apple"])
  expect(api().valueAsString).toBe("apple")
  expect(api().selectedItems).toEqual(["apple"])
})
