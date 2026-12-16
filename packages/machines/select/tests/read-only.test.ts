// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, test } from "vitest"
import * as select from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const collection = select.collection({ items: ["apple", "banana"] })

function setup(props: { readOnly?: boolean } = {}) {
  const service = new VanillaMachine(select.machine, { id: "fruit", collection, defaultValue: ["apple"], ...props })
  service.start()
  const api = () => select.connect(service.service, normalizeProps)
  const clickClearTrigger = async () => {
    api().getClearTriggerProps().onClick(new MouseEvent("click"))
    await Promise.resolve()
  }
  return { api, clickClearTrigger }
}

describe("@zag-js/select read-only", () => {
  test("the clear trigger keeps the value", async () => {
    const { api, clickClearTrigger } = setup({ readOnly: true })
    await clickClearTrigger()
    expect(api().value).toEqual(["apple"])
  })

  test("the clear trigger clears an editable value", async () => {
    const { api, clickClearTrigger } = setup()
    await clickClearTrigger()
    expect(api().value).toEqual([])
  })
})
