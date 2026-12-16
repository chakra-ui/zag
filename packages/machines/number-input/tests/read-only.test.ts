import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function setup(readOnly: boolean) {
  const numberInput = new VanillaMachine(machine, { id: "number-input", defaultValue: "5", readOnly })
  const api = connect(numberInput.service, normalizeProps)
  return [api.getRootProps(), api.getLabelProps(), api.getControlProps(), api.getInputProps()].map(
    (props) => props["data-readonly"],
  )
}

describe("@zag-js/number-input read-only", () => {
  test("marks the root, label, control and input", () => {
    expect(setup(true)).toEqual(["", "", "", ""])
  })

  test("leaves an editable number input unmarked", () => {
    expect(setup(false)).toEqual([undefined, undefined, undefined, undefined])
  })
})
