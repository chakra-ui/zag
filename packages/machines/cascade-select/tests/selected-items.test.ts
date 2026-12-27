// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, expect, test } from "vitest"
import * as cascadeSelect from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const kenya = { value: "kenya", label: "Kenya" }
const africa = { value: "africa", label: "Africa", children: [kenya] }
const japan = { value: "japan", label: "Japan" }
const asia = { value: "asia", label: "Asia", children: [japan] }

const collection = cascadeSelect.collection({
  rootNode: { value: "root", label: "World", children: [africa, asia] },
})

let service: VanillaMachine<any> | undefined

afterEach(() => {
  service?.stop()
  service = undefined
})

function setup(props: Partial<cascadeSelect.Props>) {
  const machine = new VanillaMachine(cascadeSelect.machine, { id: "location", collection, ...props })
  service = machine
  machine.start()
  const api = () => cascadeSelect.connect(machine.service, normalizeProps)
  return { api, machine }
}

test("a default value is shown before anything is chosen", () => {
  const { api } = setup({ defaultValue: [["africa", "kenya"]] })
  expect(api().valueAsString).toBe("Africa / Kenya")
  expect(api().selectedItems).toEqual([[africa, kenya]])
})

test("a controlled value changed from outside is shown", async () => {
  const { api, machine } = setup({ value: [["africa", "kenya"]] })
  machine.updateProps({ value: [["asia", "japan"]] })
  await Promise.resolve()
  expect(api().valueAsString).toBe("Asia / Japan")
})

test("onValueChange gets the items of the new value", async () => {
  const changes: cascadeSelect.ValueChangeDetails[] = []
  const { api } = setup({ onValueChange: (details) => changes.push(details) })
  api().setValue([["asia", "japan"]])
  await Promise.resolve()
  expect(changes).toEqual([{ value: [["asia", "japan"]], items: [[asia, japan]] }])
  expect(api().valueAsString).toBe("Asia / Japan")
})
