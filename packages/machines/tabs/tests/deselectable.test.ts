// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as tabs from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<tabs.Props> = {}) {
  const onValueChange = vi.fn()
  const service = new VanillaMachine(tabs.machine, { id: "tabs", deselectable: true, onValueChange, ...props })
  service.start()
  const api = () => tabs.connect(service.service, normalizeProps)
  const click = async (value: string) => {
    service.service.send({ type: "TAB_CLICK", value })
    await Promise.resolve()
  }
  return { api, click, onValueChange }
}

describe("@zag-js/tabs deselectable", () => {
  test("setValue selects another tab instead of clearing the value", async () => {
    const { api, onValueChange } = setup({ defaultValue: "a" })
    api().setValue("b")
    await Promise.resolve()

    expect(api().value).toBe("b")
    expect(onValueChange.mock.calls).toEqual([[{ value: "b" }]])
  })

  test("setValue keeps the active tab selected", async () => {
    const { api, onValueChange } = setup({ defaultValue: "a" })
    api().setValue("a")
    await Promise.resolve()

    expect(api().value).toBe("a")
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test("clicking the active tab clears the value", async () => {
    const { api, click } = setup({ defaultValue: "a" })
    await click("b")
    expect(api().value).toBe("b")
    await click("b")
    expect(api().value).toBeNull()
  })
})
