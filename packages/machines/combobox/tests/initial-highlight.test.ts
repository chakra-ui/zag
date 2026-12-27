// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as combobox from "../src"

const items = combobox.collection({ items: ["apple", "apricot", "avocado"] })

async function openOnSelection(props: Partial<combobox.Props> = {}) {
  const machine = startMachine({
    machine: combobox.machine,
    connect: combobox.connect,
    props: { id: "combobox", autoHighlight: true, collection: items, ...props },
  })
  await machine.send({ type: "INPUT.FOCUS" })
  await machine.send({ type: "TRIGGER.CLICK", src: "trigger-click", highlight: "selected" })
  return machine
}

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

test("the opening highlight follows a value that arrives after the list opens", async () => {
  const { api, setProps } = await openOnSelection({ value: ["apple"] })
  await expect.poll(() => api().highlightedValue).toBe("apple")

  await setProps({ value: ["avocado"] })
  expect(api().highlightedValue).toBe("avocado")
})

test("typing hands the highlight to the typed query's first match", async () => {
  const { api, send, setProps } = await openOnSelection({ defaultValue: ["apricot"] })
  await expect.poll(() => api().highlightedValue).toBe("apricot")

  await send({ type: "INPUT.CHANGE", value: "a" })
  await setProps({ collection: combobox.collection({ items: ["avocado", "apricot"] }) })
  await nextFrame()
  expect(api().highlightedValue).toBe("avocado")
})

test("moving the highlight stops it following the value", async () => {
  const { api, send, setProps } = await openOnSelection({ value: ["apple"] })
  await expect.poll(() => api().highlightedValue).toBe("apple")
  await send({ type: "INPUT.ARROW_DOWN" })
  expect(api().highlightedValue).toBe("apricot")

  await setProps({ value: ["avocado"] })
  expect(api().highlightedValue).toBe("apricot")
})

test("autoHighlight passes over a disabled first match", async () => {
  const { api, send, setProps } = await openOnSelection()
  await send({ type: "INPUT.CHANGE", value: "a" })
  await setProps({
    collection: combobox.collection({
      items: ["apple", "apricot", "avocado"],
      isItemDisabled: (item) => item === "apple",
    }),
  })
  await expect.poll(() => api().highlightedValue).toBe("apricot")
})
