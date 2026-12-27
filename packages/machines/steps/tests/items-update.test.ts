// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { connect } from "../src/steps.connect"
import { machine } from "../src/steps.machine"

const createItems = (due: Date) => [{ value: "a", due }, { value: "b" }]

describe("steps / items update", () => {
  test("api.items reflects a changed date on an item", async () => {
    const steps = startMachine({
      machine,
      connect,
      props: { id: "steps", items: createItems(new Date(2024, 0, 1)) },
    })
    expect(steps.api().items[0]).toEqual({ value: "a", due: new Date(2024, 0, 1) })

    await steps.setProps({ items: createItems(new Date(2024, 0, 2)) })
    expect(steps.api().items[0]).toEqual({ value: "a", due: new Date(2024, 0, 2) })
  })
})
