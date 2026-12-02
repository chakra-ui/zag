import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/signature-pad.connect"
import { machine } from "../src/signature-pad.machine"

function render(props: Record<string, any>) {
  const service = new VanillaMachine(machine, { id: "signature", ...props })
  return connect(service.service, normalizeProps)
}

describe("@zag-js/signature-pad invalid prop", () => {
  test("marks the root, label and control as invalid", () => {
    const api = render({ invalid: true })

    expect(api.getRootProps()).toHaveProperty("data-invalid", "")
    expect(api.getLabelProps()).toHaveProperty("data-invalid", "")
    expect(api.getControlProps()).toHaveProperty("data-invalid", "")
    expect(api.getControlProps()).toHaveProperty("aria-invalid", "true")
  })

  test("omits invalid attributes by default", () => {
    const api = render({})

    expect(api.getRootProps()).not.toHaveProperty("data-invalid")
    expect(api.getLabelProps()).not.toHaveProperty("data-invalid")
    expect(api.getControlProps()).not.toHaveProperty("data-invalid")
    expect(api.getControlProps()).not.toHaveProperty("aria-invalid")
  })
})
