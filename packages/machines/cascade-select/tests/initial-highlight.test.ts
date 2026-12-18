// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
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

function setup() {
  return startMachine({
    machine: cascadeSelect.machine,
    connect: cascadeSelect.connect,
    props: { id: "location", collection, value: [["africa", "kenya"]] },
  })
}

test("the opening highlight follows a value that arrives after the list opens", async () => {
  const { api, send, setProps } = setup()
  await send({ type: "TRIGGER.CLICK", src: "trigger-click" })
  expect(api().highlightedValue).toEqual(["africa", "kenya"])

  await setProps({ value: [["asia", "japan"]] })
  expect(api().highlightedValue).toEqual(["asia", "japan"])
})

test("moving the highlight stops it following the value", async () => {
  const { api, send, setProps } = setup()
  await send({ type: "TRIGGER.CLICK", src: "trigger-click" })
  // Back out of Kenya to its parent
  await send({ type: "CONTENT.ARROW_LEFT" })
  expect(api().highlightedValue).toEqual(["africa"])

  await setProps({ value: [["asia", "japan"]] })
  expect(api().highlightedValue).toEqual(["africa"])
})
