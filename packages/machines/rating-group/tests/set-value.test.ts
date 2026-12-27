// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as rating from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<rating.Props> = {}) {
  const service = new VanillaMachine(rating.machine, { id: "rating", ...props })
  service.start()
  const send = async (event: any) => {
    service.service.send(event)
    await Promise.resolve()
  }
  return { api: () => rating.connect(service.service, normalizeProps), send }
}

describe("@zag-js/rating-group setValue", () => {
  test("sets the given value while the pointer is over another item", async () => {
    const { api, send } = setup({ defaultValue: 1 })
    await send({ type: "GROUP_POINTER_OVER" })
    await send({ type: "POINTER_OVER", index: 4 })
    expect(api().hoveredValue).toBe(4)

    api().setValue(2)
    await Promise.resolve()
    expect(api().value).toBe(2)
  })

  test("a click still keeps the half of the hovered item", async () => {
    const { api, send } = setup({ allowHalf: true })
    await send({ type: "GROUP_POINTER_OVER" })
    await send({ type: "POINTER_OVER", index: 4, isMidway: true })
    await send({ type: "CLICK", value: 4 })
    expect(api().value).toBe(3.5)
  })
})
