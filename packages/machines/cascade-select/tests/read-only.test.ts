// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, test } from "vitest"
import * as cascadeSelect from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = cascadeSelect.collection({
  rootNode: {
    value: "root",
    label: "World",
    children: [
      { value: "africa", label: "Africa" },
      { value: "asia", label: "Asia" },
    ],
  },
})

function setup(props: { readOnly?: boolean } = {}) {
  const service = new VanillaMachine(cascadeSelect.machine, {
    id: "location",
    collection,
    defaultValue: [["asia"]],
    ...props,
  })
  service.start()
  const api = () => cascadeSelect.connect(service.service, normalizeProps)
  const clickClearTrigger = async () => {
    api().getClearTriggerProps().onClick(new MouseEvent("click"))
    await Promise.resolve()
  }
  return { api, clickClearTrigger }
}

describe("@zag-js/cascade-select read-only", () => {
  test("the clear trigger keeps the value", async () => {
    const { api, clickClearTrigger } = setup({ readOnly: true })
    await clickClearTrigger()
    expect(api().value).toEqual([["asia"]])
  })

  test("the clear trigger clears an editable value", async () => {
    const { api, clickClearTrigger } = setup()
    await clickClearTrigger()
    expect(api().value).toEqual([])
  })
})
