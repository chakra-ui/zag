// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as combobox from "../src"

const toCollection = (items: string[]) =>
  combobox.collection({ items, itemToValue: (item) => item.toLowerCase(), itemToString: (item) => item })

async function createChore(props: Partial<combobox.Props<string>>) {
  const harness = startMachine({
    machine: combobox.machine as combobox.Machine<string>,
    connect: combobox.connect,
    props: {
      id: "label",
      collection: toCollection(["Bug"]),
      onCreate: ({ inputValue }) => inputValue.toLowerCase(),
      ...props,
    },
  })
  const { act, send } = harness
  await act(() => send({ type: "INPUT.CHANGE", value: "Chore", src: "input-change" }))
  await act(() => send({ type: "ITEM.CLICK", value: "@@create", src: "item-select" }))
  await act(() => {})
  return harness
}

test("a created item keeps its text when the owner closes before the collection has it", async () => {
  const { act, api, setProps } = await createChore({ open: true })

  await setProps({ open: false })
  await act(() => {})
  expect(api().inputValue).toBe("Chore")
  expect(api().valueAsString).toBe("Chore")
})

test("a created item takes the collection's label once it's there", async () => {
  const { act, api, setProps } = await createChore({ defaultOpen: true })

  await setProps({ collection: toCollection(["Bug", "CHORE"]) })
  await act(() => {})
  expect(api().inputValue).toBe("CHORE")
})

test("a value set from outside that the collection doesn't have shows no text", async () => {
  const { act, api } = await createChore({ defaultOpen: true })

  await act(() => api().setValue(["unknown"]))
  await act(() => {})
  expect(api().inputValue).toBe("")
})
