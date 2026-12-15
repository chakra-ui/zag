import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function setup(readOnly: boolean) {
  const slider = new VanillaMachine(machine, { id: "slider", defaultValue: [40], readOnly })
  const api = connect(slider.service, normalizeProps)
  return [api.getRootProps(), api.getLabelProps(), api.getControlProps(), api.getThumbProps({ index: 0 })].map(
    (props) => props["data-readonly"],
  )
}

describe("@zag-js/slider read-only", () => {
  test("marks the root, label, control and thumb", () => {
    expect(setup(true)).toEqual(["", "", "", ""])
  })

  test("leaves an editable slider unmarked", () => {
    expect(setup(false)).toEqual([undefined, undefined, undefined, undefined])
  })
})
