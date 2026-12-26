import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function getTrigger(rootDisabled: boolean, itemDisabled: boolean | undefined) {
  const accordion = new VanillaMachine(machine, { id: "accordion", disabled: rootDisabled })
  const api = connect(accordion.service, normalizeProps)
  return api.getItemTriggerProps({ value: "home", disabled: itemDisabled })
}

describe("@zag-js/accordion disabled", () => {
  test("a disabled accordion disables an item with disabled: false", () => {
    expect(getTrigger(true, false).disabled).toBe(true)
  })

  test("an item can be disabled on its own", () => {
    expect(getTrigger(false, true).disabled).toBe(true)
    expect(getTrigger(false, undefined).disabled).toBe(false)
  })
})
