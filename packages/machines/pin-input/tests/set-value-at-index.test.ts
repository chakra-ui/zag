// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

let service: VanillaMachine<any> | undefined

afterEach(() => {
  service?.stop()
  service = undefined
})

function render(defaultValue: string[]) {
  service = new VanillaMachine(machine, { id: "pin", count: 3, defaultValue })
  service.start()
  return () => connect(service!.service, normalizeProps)
}

describe("@zag-js/pin-input setValueAtIndex", () => {
  test("clears a slot", async () => {
    const api = render(["1", "2", "3"])
    api().setValueAtIndex(1, "")
    await Promise.resolve()
    expect(api().value).toEqual(["1", "", "3"])
  })

  test("accepts the character of the focused slot", async () => {
    const api = render(["1", "2", ""])
    service!.send({ type: "INPUT.FOCUS", index: 0 })
    await Promise.resolve()
    api().setValueAtIndex(2, "1")
    await Promise.resolve()
    expect(api().value).toEqual(["1", "2", "1"])
  })
})
