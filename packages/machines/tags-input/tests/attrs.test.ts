import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function getApi(props: { autoFocus?: boolean; disabled?: boolean }) {
  const service = new VanillaMachine(machine, { id: "tags-input", ...props })
  return connect(service.service, normalizeProps)
}

describe("@zag-js/tags-input data attributes", () => {
  test("marks the root, control and label of a focused tags input", () => {
    const api = getApi({ autoFocus: true })
    const parts = [api.getRootProps(), api.getControlProps(), api.getLabelProps()]
    expect(parts.map((part) => part["data-focus"])).toEqual(["", "", ""])
  })

  test("marks the root, control, label and input of a disabled tags input", () => {
    const api = getApi({ disabled: true })
    const parts = [api.getRootProps(), api.getControlProps(), api.getLabelProps(), api.getInputProps()]
    expect(parts.map((part) => part["data-disabled"])).toEqual(["", "", "", ""])
  })

  test("leaves the parts of an idle, enabled tags input unmarked", () => {
    const api = getApi({})
    const parts = [api.getRootProps(), api.getControlProps(), api.getLabelProps(), api.getInputProps()]
    expect(parts.map((part) => [part["data-focus"], part["data-disabled"]])).toEqual(
      Array(4).fill([undefined, undefined]),
    )
  })
})
